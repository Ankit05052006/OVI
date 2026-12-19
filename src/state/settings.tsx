import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import i18n from '@/i18n';
import { createSalt, hashPin, isValidPin, verifyPin } from '@/lib/pin';
import {
  createDefaultSettings,
  parseStoredSettings,
  sanitizeSettings,
  SETTINGS_KEY,
  type LifeStage,
  type SettingsState,
} from '@/lib/settings';
import * as storage from '@/lib/storage';

type FinishInput = {
  lastPeriod: string | null;
  pin: string | null;
  lifeStage: ReadonlyArray<LifeStage>;
};

type SettingsContextValue = {
  settings: SettingsState;
  hydrated: boolean;
  isLocked: boolean;
  update: (patch: Partial<SettingsState>) => void;
  finishOnboarding: (input: FinishInput) => Promise<void>;
  enablePin: (pin: string) => Promise<void>;
  disablePin: () => void;
  unlock: (pin: string) => Promise<boolean>;
  lock: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>(createDefaultSettings);
  const [hydrated, setHydrated] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    let alive = true;
    storage
      .getItem(SETTINGS_KEY)
      .then((raw) => {
        if (alive) setSettings(parseStoredSettings(raw));
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(() => {});
  }, [settings, hydrated]);

  useEffect(() => {
    if (i18n.language !== settings.language) {
      void i18n.changeLanguage(settings.language);
    }
  }, [settings.language]);

  const update = useCallback((patch: Partial<SettingsState>) => {
    setSettings((prev) => sanitizeSettings({ ...prev, ...patch }));
  }, []);

  const finishOnboarding = useCallback(async ({ lastPeriod, pin, lifeStage }: FinishInput) => {
    let pinHash: string | null = null;
    let pinSalt: string | null = null;
    if (pin && isValidPin(pin)) {
      pinSalt = await createSalt();
      pinHash = await hashPin(pin, pinSalt);
    }
    setSettings((prev) =>
      sanitizeSettings({ ...prev, onboarded: true, lastPeriod, lifeStage, pinHash, pinSalt }),
    );
    setUnlocked(true);
  }, []);

  const enablePin = useCallback(async (pin: string) => {
    if (!isValidPin(pin)) return;
    const salt = await createSalt();
    const hash = await hashPin(pin, salt);
    setSettings((prev) => sanitizeSettings({ ...prev, pinSalt: salt, pinHash: hash }));
    setUnlocked(true);
  }, []);

  const disablePin = useCallback(() => {
    setSettings((prev) => sanitizeSettings({ ...prev, pinHash: null, pinSalt: null }));
    setUnlocked(true);
  }, []);

  const unlock = useCallback(
    async (pin: string) => {
      if (!settings.pinHash || !settings.pinSalt) {
        setUnlocked(true);
        return true;
      }
      const ok = await verifyPin(pin, settings.pinSalt, settings.pinHash);
      if (ok) setUnlocked(true);
      return ok;
    },
    [settings.pinHash, settings.pinSalt],
  );

  const lock = useCallback(() => {
    if (settings.pinHash) setUnlocked(false);
  }, [settings.pinHash]);

  const isLocked = Boolean(settings.pinHash) && hydrated && !unlocked;

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      hydrated,
      isLocked,
      update,
      finishOnboarding,
      enablePin,
      disablePin,
      unlock,
      lock,
    }),
    [settings, hydrated, isLocked, update, finishOnboarding, enablePin, disablePin, unlock, lock],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
