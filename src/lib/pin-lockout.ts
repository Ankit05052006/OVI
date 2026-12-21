// PIN attempt lockout. After several wrong PINs the pad locks for a short
// time, and the wait doubles for each further wrong try up to a cap.

export const MAX_PIN_ATTEMPTS = 5;
export const BASE_LOCKOUT_MS = 30_000;
export const MAX_LOCKOUT_MS = 15 * 60_000;

export type PinAttemptState = {
  failures: number;
  lockedUntil: number | null;
};

export const DEFAULT_PIN_ATTEMPTS: PinAttemptState = { failures: 0, lockedUntil: null };

export function lockoutDurationMs(failures: number): number {
  if (failures < MAX_PIN_ATTEMPTS) return 0;
  const extra = Math.min(failures - MAX_PIN_ATTEMPTS, 6);
  return Math.min(BASE_LOCKOUT_MS * 2 ** extra, MAX_LOCKOUT_MS);
}

export function registerPinFailure(state: PinAttemptState, now: number): PinAttemptState {
  const failures = Math.max(0, Math.floor(state.failures)) + 1;
  if (failures < MAX_PIN_ATTEMPTS) return { failures, lockedUntil: null };
  return { failures, lockedUntil: now + lockoutDurationMs(failures) };
}

export function lockoutRemainingMs(state: PinAttemptState, now: number): number {
  if (state.lockedUntil === null) return 0;
  return Math.max(0, state.lockedUntil - now);
}

export function isPinLockedOut(state: PinAttemptState, now: number): boolean {
  return lockoutRemainingMs(state, now) > 0;
}

export function clearPinFailures(): PinAttemptState {
  return { failures: 0, lockedUntil: null };
}
