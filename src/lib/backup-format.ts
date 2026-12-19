import { ENTRY_LIMITS, type CycleRecord, type DayEntry } from './cycles';

export const BACKUP_APP = 'ovisphere';
export const BACKUP_PAYLOAD_VERSION = 1;

export type BackupPayload = {
  app: typeof BACKUP_APP;
  version: 1;
  exportedAt: string;
  cycles: CycleRecord[];
  entries: DayEntry[];
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && ISO_DATE.test(value);
}

function clampInt(value: unknown, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.round(value)));
}

export function createBackupPayload(
  cycles: CycleRecord[],
  entries: DayEntry[],
  nowIso: string = new Date().toISOString(),
): BackupPayload {
  return {
    app: BACKUP_APP,
    version: BACKUP_PAYLOAD_VERSION,
    exportedAt: nowIso,
    cycles: cycles.map((cycle) => ({ ...cycle })),
    entries: entries.map((entry) => ({ ...entry })),
  };
}

/** Checks and cleans data from a decrypted backup before it touches the database. */
export function sanitizeBackupPayload(value: unknown): BackupPayload {
  if (!value || typeof value !== 'object') throw new Error('INVALID_BACKUP');
  const raw = value as Record<string, unknown>;
  if (raw.app !== BACKUP_APP || raw.version !== BACKUP_PAYLOAD_VERSION) throw new Error('INVALID_BACKUP');
  if (!Array.isArray(raw.cycles) || !Array.isArray(raw.entries)) throw new Error('INVALID_BACKUP');

  const cycles: CycleRecord[] = [];
  const seenStarts = new Set<string>();
  for (const item of raw.cycles) {
    if (!item || typeof item !== 'object') continue;
    const cycle = item as Record<string, unknown>;
    if (typeof cycle.id !== 'string' || cycle.id.length === 0) continue;
    if (!isIsoDate(cycle.startDate)) continue;
    const endDate = cycle.endDate === null || cycle.endDate === undefined ? null : cycle.endDate;
    if (endDate !== null && (!isIsoDate(endDate) || endDate < cycle.startDate)) continue;
    if (seenStarts.has(cycle.startDate)) continue;
    seenStarts.add(cycle.startDate);
    cycles.push({ id: cycle.id.slice(0, 80), startDate: cycle.startDate, endDate });
  }

  const entries: DayEntry[] = [];
  const seenDates = new Set<string>();
  for (const item of raw.entries) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    if (!isIsoDate(entry.date) || seenDates.has(entry.date)) continue;
    seenDates.add(entry.date);
    entries.push({
      date: entry.date,
      flow: clampInt(entry.flow, ENTRY_LIMITS.flow),
      cramps: clampInt(entry.cramps, ENTRY_LIMITS.cramps),
      mood: clampInt(entry.mood, ENTRY_LIMITS.mood),
      energy: clampInt(entry.energy, ENTRY_LIMITS.energy),
      sleep: clampInt(entry.sleep, ENTRY_LIMITS.sleep),
      note: typeof entry.note === 'string' ? entry.note.slice(0, ENTRY_LIMITS.noteMax) : '',
      updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date(0).toISOString(),
    });
  }

  return {
    app: BACKUP_APP,
    version: BACKUP_PAYLOAD_VERSION,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString(),
    cycles,
    entries,
  };
}
