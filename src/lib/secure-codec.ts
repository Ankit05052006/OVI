// Pure AES-256-GCM helpers for encrypting local feature data at rest.
// The device key is generated once and kept on the phone.
import { gcm } from '@noble/ciphers/aes';
import { bytesToUtf8, utf8ToBytes } from '@noble/ciphers/utils';

import { base64ToBytes, bytesToBase64 } from './base64';

export const LOCAL_STORE_FORMAT = 'ovisphere-local-v1';

export type LocalEnvelope = {
  format: typeof LOCAL_STORE_FORMAT;
  iv: string;
  data: string;
};

export function encryptLocal(plainText: string, key: Uint8Array, iv: Uint8Array): string {
  if (key.length !== 32 || iv.length !== 12) throw new Error('BAD_KEY_OR_IV');
  const cipher = gcm(key, iv).encrypt(utf8ToBytes(plainText));
  const envelope: LocalEnvelope = {
    format: LOCAL_STORE_FORMAT,
    iv: bytesToBase64(iv),
    data: bytesToBase64(cipher),
  };
  return JSON.stringify(envelope);
}

export function decryptLocal(text: string, key: Uint8Array): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('BAD_LOCAL_DATA');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('BAD_LOCAL_DATA');
  const env = parsed as Record<string, unknown>;
  if (env.format !== LOCAL_STORE_FORMAT || typeof env.iv !== 'string' || typeof env.data !== 'string') {
    throw new Error('BAD_LOCAL_DATA');
  }
  const iv = base64ToBytes(env.iv);
  const data = base64ToBytes(env.data);
  return bytesToUtf8(gcm(key, iv).decrypt(data));
}

export function keyToBase64(key: Uint8Array): string {
  return bytesToBase64(key);
}

export function keyFromBase64(text: string): Uint8Array | null {
  try {
    const bytes = base64ToBytes(text);
    return bytes.length === 32 ? bytes : null;
  } catch {
    return null;
  }
}
