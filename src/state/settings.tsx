import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import i18n from '@/i18n';
import { pickUnlockMode } from '@/features/disguise/disguise';
import { isFeatureEnabled } from '@/features/flags';
import { getActiveProfileId } from '@/lib/active-profile';
import { createSalt, hashPin, isValidPin, needsPinRehash, verifyPin } from '@/lib/pin';
import { isPinLockedOut, registerPinFailure } from '@/lib/pin-lockout';
import { DEFAULT_PROFILE_ID, scopedKey } from '@/lib/profiles';
import {
  createDefaultSettings,
  parseStoredSettings,
  sanitizeSettings,
  seedProfileSettings,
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
  isDecoy: boolean;
  update: (patch: Partial<SettingsState>) => void;
  finishOnboarding: (input: FinishInput) => Promise<void>;
  enablePin: (pin: string) => Promise<void>;
  disablePin: () => void;
  enableDecoyPin: (pin: string) => Promise<void>;
  disableDecoyPin: () => void;
  unlock: (pin: string) => Promise<boolean>;
  lock: () => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsState>(createDefaultSettings);
  const [hydrated, setHydrated] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [decoy, setDecoy] = useState(false);

  // The profile provider remounts this tree on a profile switch, so the key is stable here.
  const [storageKey] = useState(() => {
    const profileId = getActiveProfileId();
    return { own: scopedKey(SETTINGS_KEY, profileId), profileId };
  });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const raw = await storage.getItem(storageKey.own);
      if (raw) {
        if (alive) setSettings(parseStoredSettings(raw));
        return;
      }
      if (storageKey.profileId !== DEFAULT_PROFILE_ID) {
        // A new profile starts fresh, but keeps the app language and family recovery code.
        const baseRaw = await storage.getItem(SETTINGS_KEY);
        if (alive && baseRaw) setSettings(seedProfileSettings(parseStoredSettings(baseRaw)));
      }
    };
    load()
      .catch(() => {})
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    storage.setItem(storageKey.own, JSON.stringify(settings)).catch(() => {});
  }, [settings, hydrated, storageKey]);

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
      sanitizeSettings({
        ...prev,
        onboarded: true,
        lastPeriod,
        lifeStage,
        pinHash,
        pinSalt,
        pinFailures: 0,
        pinLockedUntil: null,
        easyMode: prev.easyMode || lifeStage.includes('senior'),
        // Village / low-literacy profiles start with big buttons and simpler screens.
        lowLiteracy: prev.lowLiteracy || lifeStage.includes('village'),
      }),
    );
    setUnlocked(true);
  }, []);

  const enablePin = useCallback(async (pin: string) => {
    if (!isValidPin(pin)) return;
    const salt = await createSalt();
    const hash = await hashPin(pin, salt);
    setSettings((prev) =>
      sanitizeSettings({ ...prev, pinSalt: salt, pinHash: hash, pinFailures: 0, pinLockedUntil: null }),
    );
    setUnlocked(true);
  }, []);

  const disablePin = useCallback(() => {
    setSettings((prev) =>
      sanitizeSettings({
        ...prev,
        pinHash: null,
        pinSalt: null,
        pinFailures: 0,
        pinLockedUntil: null,
        disguiseMode: false,
      }),
    );
    setDecoy(false);
    setUnlocked(true);
  }, []);

  const enableDecoyPin = useCallback(async (pin: string) => {
    if (!isValidPin(pin)) return;
    const salt = await createSalt();
    const hash = await hashPin(pin, salt);
    setSettings((prev) =>
      sanitizeSettings({ ...prev, decoyPinSalt: salt, decoyPinHash: hash, disguiseMode: true }),
    );
  }, []);

  const disableDecoyPin = useCallback(() => {
    setSettings((prev) =>
      sanitizeSettings({ ...prev, decoyPinHash: null, decoyPinSalt: null, disguiseMode: false }),
    );
    setDecoy(false);
  }, []);

  const unlock = useCallback(
    async (pin: string) => {
      if (!settings.pinHash || !settings.pinSalt) {
        setUnlocked(true);
        return true;
      }
      const now = Date.now();
      const attempt = { failures: settings.pinFailures, lockedUntil: settings.pinLockedUntil };
      if (isPinLockedOut(attempt, now)) return false;
      const realOk = await verifyPin(pin, settings.pinSalt, settings.pinHash);
      let decoyOk = false;
      if (!realOk && settings.disguiseMode && settings.decoyPinHash && settings.decoyPinSalt) {
        decoyOk = await verifyPin(pin, settings.decoyPinSalt, settings.decoyPinHash);
      }
      const disguiseAllowed = isFeatureEnabled('disguiseMode');
      const mode = pickUnlockMode({
        realOk,
        decoyOk: decoyOk && disguiseAllowed,
        disguiseMode: settings.disguiseMode && disguiseAllowed,
      });
      if (mode === 'none') {
        const next = registerPinFailure(attempt, now);
        setSettings((prev) =>
          sanitizeSettings({ ...prev, pinFailures: next.failures, pinLockedUntil: next.lockedUntil }),
        );
        return false;
      }
      // Upgrade old salted SHA-256 hashes to PBKDF2 after a correct unlock.
      if (realOk && needsPinRehash(settings.pinHash)) {
        const upgraded = await hashPin(pin, settings.pinSalt);
        setSettings((prev) =>
          sanitizeSettings({ ...prev, pinHash: upgraded, pinFailures: 0, pinLockedUntil: null }),
        );
      } else if (decoyOk && settings.decoyPinHash && settings.decoyPinSalt && needsPinRehash(settings.decoyPinHash)) {
        const upgraded = await hashPin(pin, settings.decoyPinSalt);
        setSettings((prev) =>
          sanitizeSettings({ ...prev, decoyPinHash: upgraded, pinFailures: 0, pinLockedUntil: null }),
        );
      } else if (settings.pinFailures !== 0 || settings.pinLockedUntil !== null) {
        setSettings((prev) =>
          sanitizeSettings({ ...prev, pinFailures: 0, pinLockedUntil: null }),
        );
      }
      setDecoy(mode === 'decoy');
      setUnlocked(true);
      return true;
    },
    [
      settings.pinHash,
      settings.pinSalt,
      settings.pinFailures,
      settings.pinLockedUntil,
      settings.disguiseMode,
      settings.decoyPinHash,
      settings.decoyPinSalt,
    ],
  );

  const lock = useCallback(() => {
    if (settings.pinHash) {
      setUnlocked(false);
      setDecoy(false);
    }
  }, [settings.pinHash]);

  const isLocked = Boolean(settings.pinHash) && hydrated && !unlocked;

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      hydrated,
      isLocked,
      isDecoy: decoy && Boolean(settings.pinHash),
      update,
      finishOnboarding,
      enablePin,
      disablePin,
      enableDecoyPin,
      disableDecoyPin,
      unlock,
      lock,
    }),
    [
      settings,
      hydrated,
      isLocked,
      decoy,
      update,
      finishOnboarding,
      enablePin,
      disablePin,
      enableDecoyPin,
      disableDecoyPin,
      unlock,
      lock,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
