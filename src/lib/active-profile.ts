// The profile that is active right now. The ProfilesProvider sets this before
// the other providers load their data.

import { DEFAULT_PROFILE_ID, scopedKey } from './profiles';

let activeProfileId = DEFAULT_PROFILE_ID;

export function getActiveProfileId(): string {
  return activeProfileId;
}

export function setActiveProfileIdForRuntime(id: string): void {
  activeProfileId = id && /^[a-z0-9-]{1,40}$/.test(id) ? id : DEFAULT_PROFILE_ID;
}

/** Local storage key for the active profile. */
export function scopedKeyForActive(baseKey: string): string {
  return scopedKey(baseKey, activeProfileId);
}
