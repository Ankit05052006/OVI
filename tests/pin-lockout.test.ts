import { describe, expect, it } from 'vitest';

import {
  BASE_LOCKOUT_MS,
  DEFAULT_PIN_ATTEMPTS,
  MAX_LOCKOUT_MS,
  MAX_PIN_ATTEMPTS,
  clearPinFailures,
  isPinLockedOut,
  lockoutDurationMs,
  lockoutRemainingMs,
  registerPinFailure,
} from '../src/lib/pin-lockout';

describe('PIN attempt lockout', () => {
  it('allows a few wrong tries, then locks the pad', () => {
    let state = DEFAULT_PIN_ATTEMPTS;
    const t0 = 1_000_000;
    for (let attempt = 1; attempt < MAX_PIN_ATTEMPTS; attempt += 1) {
      state = registerPinFailure(state, t0);
      expect(state.failures).toBe(attempt);
      expect(isPinLockedOut(state, t0)).toBe(false);
    }
    state = registerPinFailure(state, t0);
    expect(state.failures).toBe(MAX_PIN_ATTEMPTS);
    expect(state.lockedUntil).toBe(t0 + BASE_LOCKOUT_MS);
    expect(lockoutRemainingMs(state, t0)).toBe(BASE_LOCKOUT_MS);
    expect(isPinLockedOut(state, t0 + BASE_LOCKOUT_MS - 1)).toBe(true);
    expect(isPinLockedOut(state, t0 + BASE_LOCKOUT_MS)).toBe(false);
    expect(lockoutRemainingMs(state, t0 + BASE_LOCKOUT_MS + 1)).toBe(0);
  });

  it('doubles the wait for each further wrong try and caps it', () => {
    let state = DEFAULT_PIN_ATTEMPTS;
    const t0 = 0;
    for (let i = 0; i < MAX_PIN_ATTEMPTS; i += 1) state = registerPinFailure(state, t0);
    expect(state.lockedUntil).toBe(BASE_LOCKOUT_MS);

    const once = registerPinFailure(state, t0);
    expect(once.lockedUntil).toBe(BASE_LOCKOUT_MS * 2);
    const twice = registerPinFailure(once, t0);
    expect(twice.lockedUntil).toBe(BASE_LOCKOUT_MS * 4);

    let capped = twice;
    for (let i = 0; i < 20; i += 1) capped = registerPinFailure(capped, t0);
    expect(capped.lockedUntil).toBe(MAX_LOCKOUT_MS);
    expect(lockoutDurationMs(MAX_PIN_ATTEMPTS + 100)).toBe(MAX_LOCKOUT_MS);
  });

  it('clears the counter after a correct PIN', () => {
    expect(clearPinFailures()).toEqual({ failures: 0, lockedUntil: null });
    expect(lockoutRemainingMs(clearPinFailures(), 123)).toBe(0);
    expect(isPinLockedOut(clearPinFailures(), 123)).toBe(false);
  });
});
