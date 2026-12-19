import { describe, expect, it } from 'vitest';

import {
  DISCREET_NOTIFICATION_BODY,
  DISCREET_NOTIFICATION_TITLE,
  pickUnlockMode,
} from '../src/features/disguise/disguise';

describe('disguise mode', () => {
  it('uses the real PIN first when both match', () => {
    expect(pickUnlockMode({ realOk: true, decoyOk: true, disguiseMode: true })).toBe('real');
  });

  it('opens the decoy view only when disguise mode is on', () => {
    expect(pickUnlockMode({ realOk: false, decoyOk: true, disguiseMode: true })).toBe('decoy');
    expect(pickUnlockMode({ realOk: false, decoyOk: true, disguiseMode: false })).toBe('none');
    expect(pickUnlockMode({ realOk: false, decoyOk: false, disguiseMode: true })).toBe('none');
  });

  it('has neutral discreet notification text with no health data', () => {
    expect(DISCREET_NOTIFICATION_TITLE).toBe('Notes');
    expect(DISCREET_NOTIFICATION_BODY.toLowerCase()).not.toContain('period');
    expect(DISCREET_NOTIFICATION_BODY.toLowerCase()).not.toContain('health');
  });
});
