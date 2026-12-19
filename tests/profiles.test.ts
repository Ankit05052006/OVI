import { afterEach, describe, expect, it } from 'vitest';

import { getActiveProfileId, scopedKeyForActive, setActiveProfileIdForRuntime } from '../src/lib/active-profile';
import {
  DEFAULT_PROFILE_ID,
  MAX_PROFILES,
  PROFILE_NAME_MAX,
  addProfile,
  createDefaultProfiles,
  localKeysForProfile,
  profileDbFile,
  profileDbName,
  profileRecoveryCode,
  removeProfile,
  renameProfile,
  sanitizeProfiles,
  scopedKey,
  switchProfile,
  validateProfileName,
} from '../src/lib/profiles';
import { createDefaultSettings, seedProfileSettings, sanitizeSettings } from '../src/lib/settings';
import { deriveAuthToken, normalizeRecoveryCode } from '../src/lib/sync-code';

const NOW = '2026-12-19T10:00:00.000Z';
const CODE = 'ABCD-EFGH-JKLM-NPQR';

afterEach(() => {
  setActiveProfileIdForRuntime(DEFAULT_PROFILE_ID);
});

describe('profile list', () => {
  it('starts with one default profile', () => {
    const state = createDefaultProfiles(NOW);
    expect(state.activeId).toBe(DEFAULT_PROFILE_ID);
    expect(state.profiles).toEqual([{ id: DEFAULT_PROFILE_ID, name: '', createdAt: NOW }]);
  });

  it('adds a profile and makes it active', () => {
    const state = addProfile(createDefaultProfiles(NOW), '  Maa  ', 'p-maa', NOW);
    expect(state.profiles).toHaveLength(2);
    expect(state.activeId).toBe('p-maa');
    expect(state.profiles[1]).toEqual({ id: 'p-maa', name: 'Maa', createdAt: NOW });
  });

  it('rejects empty, long, duplicate names and extra profiles', () => {
    let state = createDefaultProfiles(NOW);
    expect(validateProfileName('   ', state)).toBe('empty');
    expect(validateProfileName('x'.repeat(PROFILE_NAME_MAX + 1), state)).toBe('long');
    expect(addProfile(state, '', 'p-bad', NOW)).toBe(state);
    expect(addProfile(state, 'Maa', 'p-bad', NOW).profiles.map((p) => p.id)).toEqual([DEFAULT_PROFILE_ID, 'p-bad']);
    state = addProfile(state, 'Maa', 'p-maa', NOW);
    expect(validateProfileName('maa', state)).toBe('duplicate');
    expect(renameProfile(state, 'p-maa', 'maa')).toBe(state);
    expect(renameProfile(state, 'p-maa', 'Didi').profiles[1].name).toBe('Didi');
    expect(renameProfile(state, DEFAULT_PROFILE_ID, 'Nope')).toBe(state);
    for (let i = 2; i <= MAX_PROFILES; i += 1) {
      state = addProfile(state, `Person ${i}`, `p-${i}`, NOW);
    }
    expect(state.profiles).toHaveLength(MAX_PROFILES);
    expect(validateProfileName('Extra', state)).toBe('full');
    expect(addProfile(state, 'Extra', 'p-extra', NOW)).toBe(state);
  });

  it('switches profiles and never removes the default', () => {
    let state = addProfile(createDefaultProfiles(NOW), 'Maa', 'p-maa', NOW);
    expect(switchProfile(state, DEFAULT_PROFILE_ID).activeId).toBe(DEFAULT_PROFILE_ID);
    expect(switchProfile(state, 'missing')).toBe(state);
    state = switchProfile(state, 'p-maa');
    expect(removeProfile(state, DEFAULT_PROFILE_ID)).toBe(state);
    const after = removeProfile(state, 'p-maa');
    expect(after.profiles).toHaveLength(1);
    expect(after.activeId).toBe(DEFAULT_PROFILE_ID);
  });

  it('sanitizes stored data and keeps a default profile', () => {
    const cleaned = sanitizeProfiles({
      activeId: 'p-2',
      profiles: [
        { id: 'default', name: 'ignored', createdAt: NOW },
        { id: 'p-1', name: 'Maa', createdAt: NOW },
        { id: 'p-2', name: 'maa', createdAt: NOW },
        { id: 'p-3', name: 'Didi', createdAt: NOW },
        { id: 'bad id', name: 'Bad', createdAt: NOW },
      ],
    });
    expect(cleaned.profiles.map((p) => p.id)).toEqual(['default', 'p-1', 'p-3']);
    expect(cleaned.profiles[0].name).toBe('');
    expect(cleaned.activeId).toBe(DEFAULT_PROFILE_ID);
    expect(sanitizeProfiles(null).profiles).toHaveLength(1);
    expect(sanitizeProfiles({ activeId: 'x', profiles: [{ id: 'p-1', name: 'Maa' }] }).profiles[0].id).toBe('default');
  });
});

describe('profile isolation keys and databases', () => {
  it('keeps old keys for the default profile only', () => {
    expect(scopedKey('ovisphere.settings.v1', DEFAULT_PROFILE_ID)).toBe('ovisphere.settings.v1');
    expect(scopedKey('ovisphere.settings.v1', 'p-maa')).toBe('ovisphere.settings.v1::p-maa');
    expect(profileDbName(DEFAULT_PROFILE_ID)).toBe('ovisphere');
    expect(profileDbName('p-maa')).toBe('ovisphere_p-maa');
    expect(profileDbFile(DEFAULT_PROFILE_ID)).toBe('ovisphere.db');
    expect(profileDbFile('p-maa')).toBe('ovisphere-p-maa.db');
    expect(localKeysForProfile(DEFAULT_PROFILE_ID, ['a'])).toEqual([]);
    expect(localKeysForProfile('p-maa', ['a'])).toEqual(['a::p-maa']);
  });

  it('follows the runtime active profile', () => {
    expect(getActiveProfileId()).toBe(DEFAULT_PROFILE_ID);
    expect(scopedKeyForActive('ovisphere.garden.v1')).toBe('ovisphere.garden.v1');
    setActiveProfileIdForRuntime('p-maa');
    expect(scopedKeyForActive('ovisphere.garden.v1')).toBe('ovisphere.garden.v1::p-maa');
    setActiveProfileIdForRuntime('bad id');
    expect(getActiveProfileId()).toBe(DEFAULT_PROFILE_ID);
  });
});

describe('shared recovery code per profile', () => {
  it('keeps the default code unchanged for old cloud copies', () => {
    expect(profileRecoveryCode(CODE, DEFAULT_PROFILE_ID)).toBe(CODE);
    expect(profileRecoveryCode('abcd efgh jklm npqr', DEFAULT_PROFILE_ID)).toBe(CODE);
    expect(profileRecoveryCode('not-a-code', 'p-maa')).toBeNull();
  });

  it('derives a stable, valid, different code for another profile', () => {
    const maa = profileRecoveryCode(CODE, 'p-maa');
    const didi = profileRecoveryCode(CODE, 'p-didi');
    expect(maa).toBe(profileRecoveryCode(CODE, 'p-maa'));
    expect(normalizeRecoveryCode(maa ?? '')).toBe(maa);
    expect(maa).not.toBe(CODE);
    expect(maa).not.toBe(didi);
    expect(deriveAuthToken(maa ?? '')).not.toBe(deriveAuthToken(CODE));
    expect(deriveAuthToken(maa ?? '')).not.toBe(deriveAuthToken(didi ?? ''));
  });
});

describe('seed settings for a new profile', () => {
  it('keeps language and family recovery code but not personal choices', () => {
    const base = sanitizeSettings({
      ...createDefaultSettings(),
      language: 'bn',
      easyMode: true,
      lowLiteracy: true,
      onboarded: true,
      lastPeriod: '2026-12-01',
      lifeStage: ['woman'],
      pinHash: 'hash',
      pinSalt: 'salt',
      remindersEnabled: true,
      periodReminderEnabled: true,
      syncCode: CODE,
    });
    const seeded = seedProfileSettings(base);
    expect(seeded.language).toBe('bn');
    expect(seeded.syncCode).toBe(CODE);
    expect(seeded.onboarded).toBe(false);
    expect(seeded.lifeStage).toEqual([]);
    expect(seeded.lastPeriod).toBeNull();
    expect(seeded.pinHash).toBeNull();
    expect(seeded.easyMode).toBe(false);
    expect(seeded.syncCode).toBe(CODE);
  });
});
