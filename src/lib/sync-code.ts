import { utf8ToBytes } from '@noble/ciphers/utils';
import { pbkdf2 } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';

// A recovery code is 16 characters in 4 groups. The alphabet leaves out 0, 1, I and O
// so a person can read it out without mistakes.
export const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const RECOVERY_GROUPS = 4;
const RECOVERY_GROUP_SIZE = 4;
const CODE_LENGTH = RECOVERY_GROUPS * RECOVERY_GROUP_SIZE;
const AUTH_ITERATIONS = 100_000;
const SYNC_AUTH_SALT = utf8ToBytes('ovisphere-sync-auth-v1');

function formatRecoveryCode(compact: string): string {
  const groups: string[] = [];
  for (let i = 0; i < compact.length; i += RECOVERY_GROUP_SIZE) {
    groups.push(compact.slice(i, i + RECOVERY_GROUP_SIZE));
  }
  return groups.join('-');
}

/** Returns the code as XXXX-XXXX-XXXX-XXXX, or null when it is not a valid recovery code. */
export function normalizeRecoveryCode(input: string): string | null {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (compact.length !== CODE_LENGTH) return null;
  for (const char of compact) {
    if (!RECOVERY_ALPHABET.includes(char)) return null;
  }
  return formatRecoveryCode(compact);
}

export function generateRecoveryCode(randomBytes: (count: number) => Uint8Array): string {
  const bytes = randomBytes(CODE_LENGTH);
  let compact = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    compact += RECOVERY_ALPHABET[bytes[i] % RECOVERY_ALPHABET.length];
  }
  return formatRecoveryCode(compact);
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

/**
 * The token sent to the sync server. The server stores only its SHA-256 hash.
 * It is derived from the code with a different salt than the encryption key,
 * so a stolen token cannot open the encrypted copy.
 */
export function deriveAuthToken(code: string): string {
  const canonical = normalizeRecoveryCode(code);
  if (!canonical) throw new Error('INVALID_CODE');
  const compact = canonical.replace(/-/g, '');
  return bytesToHex(pbkdf2(sha256, utf8ToBytes(compact), SYNC_AUTH_SALT, { c: AUTH_ITERATIONS, dkLen: 32 }));
}
