import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Fragment } from 'react';

import { setActiveProfileIdForRuntime } from '@/lib/active-profile';
import {
  DEFAULT_PROFILE_ID,
  MAX_PROFILES,
  PROFILES_KEY,
  addProfile as addProfileIn,
  createDefaultProfiles,
  localKeysForProfile,
  profileDbName,
  removeProfile as removeProfileIn,
  renameProfile as renameProfileIn,
  sanitizeProfiles,
  switchProfile as switchProfileIn,
  validateProfileName,
  type Profile,
  type ProfileNameError,
  type ProfilesState,
} from '@/lib/profiles';
import * as storage from '@/lib/storage';

type ProfilesContextValue = {
  profiles: ReadonlyArray<Profile>;
  activeId: string;
  activeProfile: Profile;
  maxProfiles: number;
  addProfile: (name: string) => ProfileNameError | null;
  switchProfile: (id: string) => void;
  renameProfile: (id: string, name: string) => ProfileNameError | null;
  removeProfile: (id: string) => void;
};

const ProfilesContext = createContext<ProfilesContextValue | null>(null);

// Local entries that belong to one profile. Kept here so removal can clean them.
const PROFILE_BASE_KEYS = [
  'ovisphere.settings.v1',
  'ovisphere.signals.v1',
  'ovisphere.garden.v1',
  'ovisphere.trackers.v1',
  'ovisphere.alpona.v1',
  'ovisphere.vault.v1',
  'ovisphere.journeys.v1',
  'ovisphere.savings.v1',
  'ovisphere.padbank.v1',
  'ovisphere.asha.visits.v1',
  'ovisphere.office.pulse.v1',
];

async function removeProfileLocalData(profileId: string): Promise<void> {
  for (const key of localKeysForProfile(profileId, PROFILE_BASE_KEYS)) {
    await storage.removeItem(key).catch(() => {});
  }
  if (typeof indexedDB !== 'undefined') {
    try {
      indexedDB.deleteDatabase(profileDbName(profileId));
    } catch {
      // The cycle database may stay until the page reloads; it is no longer listed.
    }
  }
}

function newProfileId(): string {
  const bytes = Crypto.getRandomBytes(6);
  let hex = '';
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0');
  return `p-${hex}`;
}

export function ProfilesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProfilesState>(createDefaultProfiles);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let alive = true;
    storage
      .getItem(PROFILES_KEY)
      .then((raw) => {
        if (!alive) return;
        let parsed = createDefaultProfiles();
        if (raw) {
          try {
            parsed = sanitizeProfiles(JSON.parse(raw));
          } catch {
            parsed = createDefaultProfiles();
          }
        }
        setActiveProfileIdForRuntime(parsed.activeId);
        setState(parsed);
      })
      .catch(() => {
        setActiveProfileIdForRuntime(DEFAULT_PROFILE_ID);
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    storage.setItem(PROFILES_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const addProfile = useCallback(
    (name: string): ProfileNameError | null => {
      const problem = validateProfileName(name, state);
      if (problem) return problem;
      const next = addProfileIn(state, name, newProfileId());
      if (next === state) return 'empty';
      setActiveProfileIdForRuntime(next.activeId);
      setState(next);
      return null;
    },
    [state],
  );

  const switchProfile = useCallback(
    (id: string) => {
      const next = switchProfileIn(state, id);
      if (next === state) return;
      setActiveProfileIdForRuntime(next.activeId);
      setState(next);
    },
    [state],
  );

  const renameProfile = useCallback(
    (id: string, name: string): ProfileNameError | null => {
      const target = state.profiles.find((p) => p.id === id);
      if (!target) return 'bad-id';
      // Renaming to the same name is not a duplicate of itself.
      const others = { ...state, profiles: state.profiles.filter((p) => p.id !== id) };
      const problem = validateProfileName(name, others);
      if (problem) return problem;
      setState(renameProfileIn(state, id, name));
      return null;
    },
    [state],
  );

  const removeProfile = useCallback(
    (id: string) => {
      if (id === DEFAULT_PROFILE_ID) return;
      const next = removeProfileIn(state, id);
      if (next === state) return;
      void removeProfileLocalData(id);
      setActiveProfileIdForRuntime(next.activeId);
      setState(next);
    },
    [state],
  );

  const value = useMemo<ProfilesContextValue>(() => {
    const activeProfile = state.profiles.find((p) => p.id === state.activeId) ?? state.profiles[0];
    return {
      profiles: state.profiles,
      activeId: state.activeId,
      activeProfile,
      maxProfiles: MAX_PROFILES,
      addProfile,
      switchProfile,
      renameProfile,
      removeProfile,
    };
  }, [state, addProfile, switchProfile, renameProfile, removeProfile]);

  if (!hydrated) return null;

  return (
    <ProfilesContext.Provider value={value}>
      <Fragment key={state.activeId}>{children}</Fragment>
    </ProfilesContext.Provider>
  );
}

export function useProfiles(): ProfilesContextValue {
  const ctx = useContext(ProfilesContext);
  if (!ctx) throw new Error('useProfiles must be used inside ProfilesProvider');
  return ctx;
}
