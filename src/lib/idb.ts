// IndexedDB connection for web. Stores: kv (settings), cycles, entries.

export type StoreName = 'kv' | 'cycles' | 'entries';

const DB_NAME = 'ovisphere';
const DB_VERSION = 2;

export function openDb(dbName: string = DB_NAME): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const request = indexedDB.open(dbName, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('cycles')) db.createObjectStore('cycles', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('entries')) db.createObjectStore('entries', { keyPath: 'date' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open IndexedDB'));
  });
}

export function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

/** Runs one transaction and resolves when the transaction completes. */
export function runTransaction<T>(
  db: IDBDatabase,
  storeNames: StoreName | StoreName[],
  mode: IDBTransactionMode,
  action: (tx: IDBTransaction) => Promise<T>,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeNames, mode);
    let value: T;
    let failure: unknown = null;
    action(tx)
      .then((result) => {
        value = result;
      })
      .catch((error) => {
        failure = error;
      });
    tx.oncomplete = () => {
      db.close();
      if (failure) reject(failure);
      else resolve(value);
    };
    tx.onerror = () => {
      db.close();
      reject(failure ?? tx.error ?? new Error('IndexedDB transaction failed'));
    };
    tx.onabort = () => {
      db.close();
      reject(failure ?? tx.error ?? new Error('IndexedDB transaction aborted'));
    };
  });
}
