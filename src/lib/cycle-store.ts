// Cycle and check-in storage for web: IndexedDB.
// On iOS and Android Metro picks cycle-store.native.ts (SQLite) instead.

import { getActiveProfileId } from './active-profile';
import type { CycleRecord, DayEntry } from './cycles';
import { openDb, requestResult, runTransaction } from './idb';
import { profileDbName } from './profiles';

function profileDb(): Promise<IDBDatabase> {
  return openDb(profileDbName(getActiveProfileId()));
}

export async function getAllCycles(): Promise<CycleRecord[]> {
  const db = await profileDb();
  const rows = await runTransaction(db, 'cycles', 'readonly', (tx) =>
    requestResult<CycleRecord[]>(tx.objectStore('cycles').getAll()),
  );
  return rows.sort((a, b) => (a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0));
}

export async function putCycle(cycle: CycleRecord): Promise<void> {
  const db = await profileDb();
  await runTransaction(db, 'cycles', 'readwrite', async (tx) => {
    await requestResult(tx.objectStore('cycles').put(cycle));
  });
}

export async function deleteCycle(id: string): Promise<void> {
  const db = await profileDb();
  await runTransaction(db, 'cycles', 'readwrite', async (tx) => {
    await requestResult(tx.objectStore('cycles').delete(id));
  });
}

export async function getAllEntries(): Promise<DayEntry[]> {
  const db = await profileDb();
  const rows = await runTransaction(db, 'entries', 'readonly', (tx) =>
    requestResult<DayEntry[]>(tx.objectStore('entries').getAll()),
  );
  return rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export async function putEntry(entry: DayEntry): Promise<void> {
  const db = await profileDb();
  await runTransaction(db, 'entries', 'readwrite', async (tx) => {
    await requestResult(tx.objectStore('entries').put(entry));
  });
}

/** Replaces all cycles and entries in one transaction. Used by backup restore. */
export async function replaceAllData(data: { cycles: CycleRecord[]; entries: DayEntry[] }): Promise<void> {
  const db = await profileDb();
  await runTransaction(db, ['cycles', 'entries'], 'readwrite', async (tx) => {
    const cycles = tx.objectStore('cycles');
    const entries = tx.objectStore('entries');
    await requestResult(cycles.clear());
    await requestResult(entries.clear());
    await Promise.all([
      ...data.cycles.map((cycle) => requestResult(cycles.put(cycle))),
      ...data.entries.map((entry) => requestResult(entries.put(entry))),
    ]);
  });
}
