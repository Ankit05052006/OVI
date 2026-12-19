import { gcm } from '@noble/ciphers/aes';
import { bytesToUtf8, utf8ToBytes } from '@noble/ciphers/utils';
import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';

import { base64ToBytes, bytesToBase64 } from './base64';

export const BACKUP_FORMAT = 'ovisphere-backup';
export const BACKUP_FILE_VERSION = 1;
export const KDF_ITERATIONS = 100_000;
export const MIN_PASSPHRASE_LENGTH = 8;

export type EncryptedBackupFile = {
  format: typeof BACKUP_FORMAT;
  version: 1;
  kdf: 'pbkdf2-sha256';
  iterations: number;
  cipher: 'aes-256-gcm';
  salt: string;
  iv: string;
  ciphertext: string;
  createdAt: string;
};

function deriveKey(passphrase: string, salt: Uint8Array, iterations: number): Uint8Array {
  return pbkdf2(sha256, utf8ToBytes(passphrase), salt, { c: iterations, dkLen: 32 });
}

export function encryptBytes(
  plainText: string,
  passphrase: string,
  salt: Uint8Array,
  iv: Uint8Array,
  iterations: number = KDF_ITERATIONS,
): Uint8Array {
  const key = deriveKey(passphrase, salt, iterations);
  return gcm(key, iv).encrypt(utf8ToBytes(plainText));
}

export function decryptBytes(
  cipherText: Uint8Array,
  passphrase: string,
  salt: Uint8Array,
  iv: Uint8Array,
  iterations: number = KDF_ITERATIONS,
): string {
  const key = deriveKey(passphrase, salt, iterations);
  return bytesToUtf8(gcm(key, iv).decrypt(cipherText));
}

export function createEncryptedFile(
  plainText: string,
  passphrase: string,
  salt: Uint8Array,
  iv: Uint8Array,
  createdAt: string = new Date().toISOString(),
  iterations: number = KDF_ITERATIONS,
): EncryptedBackupFile {
  const ciphertext = encryptBytes(plainText, passphrase, salt, iv, iterations);
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_FILE_VERSION,
    kdf: 'pbkdf2-sha256',
    iterations,
    cipher: 'aes-256-gcm',
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(ciphertext),
    createdAt,
  };
}

export function openEncryptedFile(text: string, passphrase: string): string {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('INVALID_BACKUP');
  }
  if (!raw || typeof raw !== 'object') throw new Error('INVALID_BACKUP');
  const file = raw as Record<string, unknown>;
  if (
    file.format !== BACKUP_FORMAT ||
    file.version !== BACKUP_FILE_VERSION ||
    file.kdf !== 'pbkdf2-sha256' ||
    file.cipher !== 'aes-256-gcm' ||
    typeof file.salt !== 'string' ||
    typeof file.iv !== 'string' ||
    typeof file.ciphertext !== 'string' ||
    typeof file.iterations !== 'number' ||
    !Number.isInteger(file.iterations) ||
    file.iterations < 10_000 ||
    file.iterations > 1_000_000
  ) {
    throw new Error('INVALID_BACKUP');
  }

  let salt: Uint8Array;
  let iv: Uint8Array;
  let ciphertext: Uint8Array;
  try {
    salt = base64ToBytes(file.salt);
    iv = base64ToBytes(file.iv);
    ciphertext = base64ToBytes(file.ciphertext);
  } catch {
    throw new Error('INVALID_BACKUP');
  }
  if (salt.length < 16 || iv.length !== 12 || ciphertext.length < 16) {
    throw new Error('INVALID_BACKUP');
  }

  try {
    return decryptBytes(ciphertext, passphrase, salt, iv, file.iterations);
  } catch {
    throw new Error('WRONG_PASSPHRASE');
  }
}
