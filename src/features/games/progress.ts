// Which set of questions a game has reached today.
// Stored with the day so a new day starts at set 0 again.

export type GameProgress = { date: string; sets: Record<string, number> };

const MAX_SET = 100000;

export function createGameProgress(dateISO: string): GameProgress {
  return { date: dateISO, sets: {} };
}

export function sanitizeGameProgress(value: unknown, dateISO: string): GameProgress {
  if (!value || typeof value !== 'object') return createGameProgress(dateISO);
  const raw = value as Record<string, unknown>;
  if (raw.date !== dateISO) return createGameProgress(dateISO);
  const sets: Record<string, number> = {};
  if (raw.sets && typeof raw.sets === 'object') {
    for (const [gameId, value] of Object.entries(raw.sets as Record<string, unknown>)) {
      if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < MAX_SET) {
        sets[gameId] = value;
      }
    }
  }
  return { date: dateISO, sets };
}

export function setNumberFor(progress: GameProgress, gameId: string): number {
  return progress.sets[gameId] ?? 0;
}

export function advanceSet(progress: GameProgress, gameId: string): GameProgress {
  return {
    date: progress.date,
    sets: { ...progress.sets, [gameId]: setNumberFor(progress, gameId) + 1 },
  };
}
