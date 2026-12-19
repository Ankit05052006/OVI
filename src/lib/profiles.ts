// Shared-phone profiles. Each profile keeps its own local keys, database and
// cloud space, while sharing one recovery code (account) on the phone.

import { utf8ToBytes } from '@noble/ciphers/utils';
import { sha256 } from '@noble/hashes/sha256';

import { RECOVERY_ALPHABET, normalizeRecoveryCode } from './sync-code';

export const PROFILES_KEY = 'ovisphere.profiles.v1';
export const DEFAULT_PROFILE_ID = 'default';
export const MAX_PROFILES = 5;
export const PROFILE_NAME_MAX = 24;

export type Profile = { id: string; name: string; createdAt: string };
export type ProfilesState = { version: 1; activeId: string; profiles: Profile[] };

const ID_PATTERN = /^[a-z0-9-]{1,40}$/;

function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').slice(0, PROFILE_NAME_MAX);
}

export function createDefaultProfiles(now: string = new Date().toISOString()): ProfilesState {
  return {
    version: 1,
    activeId: DEFAULT_PROFILE_ID,
    profiles: [{ id: DEFAULT_PROFILE_ID, name: '', createdAt: now }],
  };
}

export function sanitizeProfiles(input: unknown, now: string = new Date().toISOString()): ProfilesState {
  if (!input || typeof input !== 'object') return createDefaultProfiles(now);
  const raw = input as Record<string, unknown>;
  if (!Array.isArray(raw.profiles)) return createDefaultProfiles(now);
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const profiles: Profile[] = [];
  for (const item of raw.profiles) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    if (typeof row.id !== 'string' || !ID_PATTERN.test(row.id) || seenIds.has(row.id)) continue;
    let name = typeof row.name === 'string' ? cleanName(row.name) : '';
    if (row.id === DEFAULT_PROFILE_ID) name = '';
    if (row.id !== DEFAULT_PROFILE_ID) {
      if (!name) continue;
      const key = name.toLowerCase();
      if (seenNames.has(key)) continue;
      seenNames.add(key);
    }
    if (profiles.length >= MAX_PROFILES) break;
    seenIds.add(row.id);
    profiles.push({
      id: row.id,
      name,
      createdAt: typeof row.createdAt === 'string' ? row.createdAt : now,
    });
  }
  if (!profiles.some((p) => p.id === DEFAULT_PROFILE_ID)) {
    profiles.unshift({ id: DEFAULT_PROFILE_ID, name: '', createdAt: now });
  }
  const trimmed = profiles.slice(0, MAX_PROFILES);
  const activeId =
    typeof raw.activeId === 'string' && trimmed.some((p) => p.id === raw.activeId)
      ? raw.activeId
      : DEFAULT_PROFILE_ID;
  return { version: 1, activeId, profiles: trimmed };
}

export type ProfileNameError = 'empty' | 'long' | 'duplicate' | 'full' | 'bad-id';

export function validateProfileName(name: string, state?: ProfilesState): ProfileNameError | null {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0) return 'empty';
  if (trimmed.length > PROFILE_NAME_MAX) return 'long';
  if (state) {
    if (state.profiles.length >= MAX_PROFILES) return 'full';
    const key = trimmed.toLowerCase();
    if (state.profiles.some((p) => p.name.toLowerCase() === key)) return 'duplicate';
  }
  return null;
}

/** Adds a new profile and makes it active. Returns the same state when input is not valid. */
export function addProfile(
  state: ProfilesState,
  name: string,
  id: string,
  createdAt: string = new Date().toISOString(),
): ProfilesState {
  if (validateProfileName(name, state) !== null) return state;
  if (!ID_PATTERN.test(id) || id === DEFAULT_PROFILE_ID) return state;
  if (state.profiles.some((p) => p.id === id)) return state;
  const profile: Profile = { id, name: cleanName(name), createdAt };
  return { version: 1, activeId: id, profiles: [...state.profiles, profile] };
}

export function renameProfile(state: ProfilesState, id: string, name: string): ProfilesState {
  if (id === DEFAULT_PROFILE_ID) return state;
  if (!state.profiles.some((p) => p.id === id)) return state;
  if (validateProfileName(name, state) !== null) return state;
  const nextName = cleanName(name);
  return {
    ...state,
    profiles: state.profiles.map((p) => (p.id === id ? { ...p, name: nextName } : p)),
  };
}

/** Removes a profile (never the default) and its local key space. Falls back to default. */
export function removeProfile(state: ProfilesState, id: string): ProfilesState {
  if (id === DEFAULT_PROFILE_ID) return state;
  if (!state.profiles.some((p) => p.id === id)) return state;
  const profiles = state.profiles.filter((p) => p.id !== id);
  return {
    version: 1,
    activeId: state.activeId === id ? DEFAULT_PROFILE_ID : state.activeId,
    profiles,
  };
}

export function switchProfile(state: ProfilesState, id: string): ProfilesState {
  if (!state.profiles.some((p) => p.id === id)) return state;
  return state.activeId === id ? state : { ...state, activeId: id };
}

/** Local key prefix. The default profile keeps the old keys, so existing data is kept. */
export function scopedKey(baseKey: string, profileId: string): string {
  if (!profileId || profileId === DEFAULT_PROFILE_ID) return baseKey;
  return `${baseKey}::${profileId}`;
}

/** Web IndexedDB database name for a profile. */
export function profileDbName(profileId: string): string {
  if (!profileId || profileId === DEFAULT_PROFILE_ID) return 'ovisphere';
  return `ovisphere_${profileId}`;
}

/** Native SQLite file name for a profile. */
export function profileDbFile(profileId: string): string {
  if (!profileId || profileId === DEFAULT_PROFILE_ID) return 'ovisphere.db';
  return `ovisphere-${profileId}.db`;
}

/**
 * Cloud code for a profile. The default profile uses the recovery code as-is, so
 * old cloud copies still open. Other profiles get a derived code from the same
 * recovery code, so each person has a separate cloud space under one account.
 */
export function profileRecoveryCode(baseCode: string, profileId: string): string | null {
  const canonical = normalizeRecoveryCode(baseCode);
  if (!canonical) return null;
  if (!profileId || profileId === DEFAULT_PROFILE_ID) return canonical;
  const digest = sha256(utf8ToBytes(`ovisphere-profile-sync-v1|${canonical}|${profileId}`));
  let compact = '';
  for (let i = 0; i < 16; i += 1) {
    compact += RECOVERY_ALPHABET[digest[i] % RECOVERY_ALPHABET.length];
  }
  return `${compact.slice(0, 4)}-${compact.slice(4, 8)}-${compact.slice(8, 12)}-${compact.slice(12, 16)}`;
}

/** Local key names to remove when a profile is deleted. */
export function localKeysForProfile(profileId: string, baseKeys: ReadonlyArray<string>): string[] {
  if (!profileId || profileId === DEFAULT_PROFILE_ID) return [];
  return baseKeys.map((key) => scopedKey(key, profileId));
}
