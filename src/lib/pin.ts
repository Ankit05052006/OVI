import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { utf8ToBytes } from '@noble/hashes/utils';
import * as Crypto from 'expo-crypto';

import { isValidPin } from './pin-rules';

export { PIN_LENGTH, isValidPin } from './pin-rules';

// New PIN hashes use PBKDF2-HMAC-SHA256. Existing salted SHA-256 hashes still
// verify and are upgraded on the next successful unlock.
export const PIN_HASH_PREFIX = 'pbkdf2-sha256';
export const PIN_PBKDF2_ITERATIONS = 210_000;

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

function equalHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSalt(): Promise<string> {
  return Crypto.randomUUID();
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const key = pbkdf2(sha256, utf8ToBytes(pin), utf8ToBytes(salt), {
    c: PIN_PBKDF2_ITERATIONS,
    dkLen: 32,
  });
  return `${PIN_HASH_PREFIX}$${PIN_PBKDF2_ITERATIONS}$${bytesToHex(key)}`;
}

export function needsPinRehash(expectedHash: string): boolean {
  return !expectedHash.startsWith(`${PIN_HASH_PREFIX}$`);
}

export async function verifyPin(pin: string, salt: string, expectedHash: string): Promise<boolean> {
  if (!isValidPin(pin)) return false;
  if (expectedHash.startsWith(`${PIN_HASH_PREFIX}$`)) {
    const [prefix, iterationText, expectedHex] = expectedHash.split('$');
    const iterations = Number(iterationText);
    if (
      prefix !== PIN_HASH_PREFIX ||
      !Number.isInteger(iterations) ||
      iterations < 10_000 ||
      iterations > 1_000_000 ||
      !/^[0-9a-f]{64}$/.test(expectedHex ?? '')
    ) {
      return false;
    }
    const actual = bytesToHex(
      pbkdf2(sha256, utf8ToBytes(pin), utf8ToBytes(salt), { c: iterations, dkLen: 32 }),
    );
    return equalHex(actual, expectedHex);
  }
  // Legacy hash from older builds: SHA-256("salt:pin").
  const actual = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${pin}`,
  );
  return equalHex(actual, expectedHash);
}
