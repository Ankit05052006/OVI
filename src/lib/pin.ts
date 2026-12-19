import * as Crypto from 'expo-crypto';

import { isValidPin } from './pin-rules';

export { PIN_LENGTH, isValidPin } from './pin-rules';

export async function createSalt(): Promise<string> {
  return Crypto.randomUUID();
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

export async function verifyPin(pin: string, salt: string, expectedHash: string): Promise<boolean> {
  if (!isValidPin(pin)) return false;
  const actual = await hashPin(pin, salt);
  return actual === expectedHash;
}
