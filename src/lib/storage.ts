// Offline settings storage for web: IndexedDB key-value store.
// On iOS and Android Metro picks storage.native.ts (SQLite) instead.

import { openDb, requestResult, runTransaction } from './idb';

export async function getItem(key: string): Promise<string | null> {
  const db = await openDb();
  return runTransaction(db, 'kv', 'readonly', async (tx) => {
    const result = await requestResult(tx.objectStore('kv').get(key));
    return typeof result === 'string' ? result : null;
  });
}

export async function setItem(key: string, value: string): Promise<void> {
  const db = await openDb();
  await runTransaction(db, 'kv', 'readwrite', async (tx) => {
    await requestResult(tx.objectStore('kv').put(value, key));
  });
}

export async function removeItem(key: string): Promise<void> {
  const db = await openDb();
  await runTransaction(db, 'kv', 'readwrite', async (tx) => {
    await requestResult(tx.objectStore('kv').delete(key));
  });
}
