// Cycle and check-in storage for iOS and Android: SQLite (expo-sqlite).
// Each shared-phone profile has its own database file.

import * as SQLite from 'expo-sqlite';

import { getActiveProfileId } from './active-profile';
import type { CycleRecord, DayEntry } from './cycles';
import { profileDbFile } from './profiles';

type CycleRow = { id: string; start_date: string; end_date: string | null };
type EntryRow = {
  date: string;
  flow: number;
  cramps: number;
  mood: number;
  energy: number;
  sleep: number;
  note: string;
  updated_at: string;
};

type DbHandle = ReturnType<typeof SQLite.openDatabaseSync>;

const handles = new Map<string, DbHandle>();

function openProfileDb(): DbHandle {
  const file = profileDbFile(getActiveProfileId());
  const existing = handles.get(file);
  if (existing) return existing;
  const db = SQLite.openDatabaseSync(file);
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cycles (
      id TEXT PRIMARY KEY NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT
    );
    CREATE TABLE IF NOT EXISTS entries (
      date TEXT PRIMARY KEY NOT NULL,
      flow INTEGER NOT NULL,
      cramps INTEGER NOT NULL,
      mood INTEGER NOT NULL,
      energy INTEGER NOT NULL,
      sleep INTEGER NOT NULL,
      note TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  handles.set(file, db);
  return db;
}

const UPSERT_CYCLE = `
  INSERT INTO cycles (id, start_date, end_date) VALUES (?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET start_date = excluded.start_date, end_date = excluded.end_date
`;

const UPSERT_ENTRY = `
  INSERT INTO entries (date, flow, cramps, mood, energy, sleep, note, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(date) DO UPDATE SET
    flow = excluded.flow,
    cramps = excluded.cramps,
    mood = excluded.mood,
    energy = excluded.energy,
    sleep = excluded.sleep,
    note = excluded.note,
    updated_at = excluded.updated_at
`;

export async function getAllCycles(): Promise<CycleRecord[]> {
  const rows = await openProfileDb().getAllAsync<CycleRow>('SELECT id, start_date, end_date FROM cycles ORDER BY start_date ASC');
  return rows.map((row) => ({ id: row.id, startDate: row.start_date, endDate: row.end_date }));
}

export async function putCycle(cycle: CycleRecord): Promise<void> {
  await openProfileDb().runAsync(UPSERT_CYCLE, cycle.id, cycle.startDate, cycle.endDate);
}

export async function deleteCycle(id: string): Promise<void> {
  await openProfileDb().runAsync('DELETE FROM cycles WHERE id = ?', id);
}

export async function getAllEntries(): Promise<DayEntry[]> {
  const rows = await openProfileDb().getAllAsync<EntryRow>('SELECT * FROM entries ORDER BY date ASC');
  return rows.map((row) => ({
    date: row.date,
    flow: row.flow,
    cramps: row.cramps,
    mood: row.mood,
    energy: row.energy,
    sleep: row.sleep,
    note: row.note,
    updatedAt: row.updated_at,
  }));
}

export async function putEntry(entry: DayEntry): Promise<void> {
  await openProfileDb().runAsync(
    UPSERT_ENTRY,
    entry.date,
    entry.flow,
    entry.cramps,
    entry.mood,
    entry.energy,
    entry.sleep,
    entry.note,
    entry.updatedAt,
  );
}

/** Replaces all cycles and entries in one transaction. Used by backup restore. */
export async function replaceAllData(data: { cycles: CycleRecord[]; entries: DayEntry[] }): Promise<void> {
  const db = openProfileDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM cycles; DELETE FROM entries;');
    for (const cycle of data.cycles) await putCycle(cycle);
    for (const entry of data.entries) await putEntry(entry);
  });
}
