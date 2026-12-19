// Encrypted local storage for new personal data (garden, journal, vault).
// Uses a random device key kept in local storage. This protects data at rest
// if the storage file is copied, but it does not replace the PIN lock.
import * as Crypto from 'expo-crypto';

import { keyFromBase64, decryptLocal, encryptLocal, keyToBase64 } from './secure-codec';
import * as storage from './storage';

const DEVICE_KEY_NAME = 'ovisphere.device-key.v1';

async function getDeviceKey(): Promise<Uint8Array> {
  const existing = await storage.getItem(DEVICE_KEY_NAME);
  if (existing) {
    const key = keyFromBase64(existing);
    if (key) return key;
  }
  const key = Crypto.getRandomBytes(32);
  await storage.setItem(DEVICE_KEY_NAME, keyToBase64(key));
  return key;
}

export async function secureGetJson<T>(name: string): Promise<T | null> {
  try {
    const raw = await storage.getItem(name);
    if (!raw) return null;
    const key = await getDeviceKey();
    const plain = decryptLocal(raw, key);
    return JSON.parse(plain) as T;
  } catch {
    return null;
  }
}

export async function secureSetJson(name: string, value: unknown): Promise<void> {
  const key = await getDeviceKey();
  const iv = Crypto.getRandomBytes(12);
  const encrypted = encryptLocal(JSON.stringify(value), key, iv);
  await storage.setItem(name, encrypted);
}
