// Disguise mode helpers. A decoy PIN opens a harmless recipe-only view.

export type UnlockMode = 'real' | 'decoy' | 'none';

export function pickUnlockMode(input: {
  realOk: boolean;
  decoyOk: boolean;
  disguiseMode: boolean;
}): UnlockMode {
  if (input.realOk) return 'real';
  if (input.disguiseMode && input.decoyOk) return 'decoy';
  return 'none';
}

/** Neutral notification text used when a discreet option is on. */
export const DISCREET_NOTIFICATION_TITLE = 'Notes';
export const DISCREET_NOTIFICATION_BODY = 'A small reminder is ready.';
