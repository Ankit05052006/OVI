import * as Crypto from 'expo-crypto';

import { createEncryptedFile, openEncryptedFile } from './backup-crypto';
import { createBackupPayload, sanitizeBackupPayload, type BackupPayload } from './backup-format';
import type { CycleRecord, DayEntry } from './cycles';

/** Builds the encrypted backup file text. The passphrase never leaves the phone. */
export async function makeBackup(
  cycles: CycleRecord[],
  entries: DayEntry[],
  passphrase: string,
): Promise<string> {
  const payload = createBackupPayload(cycles, entries);
  const salt = Crypto.getRandomBytes(16);
  const iv = Crypto.getRandomBytes(12);
  const file = createEncryptedFile(JSON.stringify(payload), passphrase, salt, iv, payload.exportedAt);
  return JSON.stringify(file, null, 2);
}

/** Opens a backup file and returns checked data. Throws WRONG_PASSPHRASE or INVALID_BACKUP. */
export async function readBackup(text: string, passphrase: string): Promise<BackupPayload> {
  const plainText = openEncryptedFile(text, passphrase);
  let parsed: unknown;
  try {
    parsed = JSON.parse(plainText);
  } catch {
    throw new Error('INVALID_BACKUP');
  }
  return sanitizeBackupPayload(parsed);
}
