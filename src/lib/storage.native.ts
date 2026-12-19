// Offline storage for iOS and Android: SQLite (expo-sqlite key-value store).

import Storage from 'expo-sqlite/kv-store';

export async function getItem(key: string): Promise<string | null> {
  return Storage.getItem(key);
}

export async function setItem(key: string, value: string): Promise<void> {
  await Storage.setItem(key, value);
}

export async function removeItem(key: string): Promise<void> {
  await Storage.removeItem(key);
}
