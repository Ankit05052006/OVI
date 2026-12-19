import * as Crypto from 'expo-crypto';

import { getActiveProfileId } from './active-profile';
import { createEncryptedFile, openEncryptedFile } from './backup-crypto';
import { createBackupPayload, sanitizeBackupPayload, type BackupPayload } from './backup-format';
import type { CycleRecord, DayEntry } from './cycles';
import { profileRecoveryCode } from './profiles';
import { deriveAuthToken, normalizeRecoveryCode } from './sync-code';

// Each shared-phone profile uses its own cloud space under the same recovery code.
function codeForActiveProfile(code: string): string {
  const effective = profileRecoveryCode(code, getActiveProfileId());
  if (!effective) throw new SyncError('INVALID_CODE');
  return effective;
}

// Cloud sync keeps the phone as the source of truth.
// The phone encrypts the snapshot with the recovery code before upload.
// The server stores scrambled text and its revision number. It cannot read the data.

export type SyncErrorCode =
  | 'NO_SERVER'
  | 'OFFLINE'
  | 'INVALID_CODE'
  | 'WRONG_CODE'
  | 'NO_CLOUD_COPY'
  | 'CONFLICT'
  | 'PUSH_FAILED'
  | 'SERVER';

export class SyncError extends Error {
  code: SyncErrorCode;
  revision: number;

  constructor(code: SyncErrorCode, revision: number = 0) {
    super(code);
    this.code = code;
    this.revision = revision;
  }
}

const REQUEST_TIMEOUT_MS = 15_000;

export function apiBaseUrl(): string {
  return (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
}

function requireCode(code: string): string {
  const canonical = normalizeRecoveryCode(code);
  if (!canonical) throw new SyncError('INVALID_CODE');
  return canonical;
}

export function encryptSnapshot(cycles: CycleRecord[], entries: DayEntry[], code: string): string {
  const canonical = requireCode(code);
  const payload = createBackupPayload(cycles, entries);
  const salt = Crypto.getRandomBytes(16);
  const iv = Crypto.getRandomBytes(12);
  const file = createEncryptedFile(JSON.stringify(payload), canonical, salt, iv, payload.exportedAt);
  return JSON.stringify(file);
}

export function decryptSnapshot(text: string, code: string): BackupPayload {
  const canonical = requireCode(code);
  let plain: string;
  try {
    plain = openEncryptedFile(text, canonical);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    throw new SyncError(message === 'WRONG_PASSPHRASE' ? 'WRONG_CODE' : 'SERVER');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(plain);
  } catch {
    throw new SyncError('SERVER');
  }
  try {
    return sanitizeBackupPayload(parsed);
  } catch {
    throw new SyncError('SERVER');
  }
}

async function request(
  baseUrl: string,
  path: string,
  method: string,
  token: string,
  body?: unknown,
): Promise<Response> {
  if (!baseUrl) throw new SyncError('NO_SERVER');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new SyncError('OFFLINE');
  } finally {
    clearTimeout(timer);
  }
}

function authFor(code: string): string {
  try {
    return deriveAuthToken(code);
  } catch {
    throw new SyncError('INVALID_CODE');
  }
}

async function register(code: string, baseUrl: string): Promise<number> {
  const response = await request(baseUrl, '/v1/sync/register', 'POST', authFor(code));
  if (!response.ok) throw new SyncError('SERVER');
  const data = (await response.json()) as { revision?: number };
  return Number(data.revision) || 0;
}

async function pushVault(
  code: string,
  ciphertext: string,
  baseRevision: number,
  baseUrl: string,
): Promise<number> {
  const response = await request(baseUrl, '/v1/sync/vault', 'PUT', authFor(code), {
    baseRevision,
    ciphertext,
  });
  if (response.status === 409) {
    const body = (await response.json().catch(() => null)) as { detail?: { revision?: number } } | null;
    throw new SyncError('CONFLICT', typeof body?.detail?.revision === 'number' ? body.detail.revision : 0);
  }
  if (!response.ok) throw new SyncError('SERVER');
  const data = (await response.json()) as { revision?: number };
  return Number(data.revision) || baseRevision + 1;
}

/** Encrypts and uploads the phone's data. Phone wins: on a conflict it retries on the latest revision. */
export async function syncToCloud(
  code: string,
  cycles: CycleRecord[],
  entries: DayEntry[],
  baseUrl: string = apiBaseUrl(),
): Promise<number> {
  const canonical = requireCode(codeForActiveProfile(code));
  const ciphertext = encryptSnapshot(cycles, entries, canonical);
  let revision = await register(canonical, baseUrl);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await pushVault(canonical, ciphertext, revision, baseUrl);
    } catch (error) {
      if (error instanceof SyncError && error.code === 'CONFLICT') {
        revision = error.revision;
        continue;
      }
      throw error;
    }
  }
  throw new SyncError('SERVER');
}

export async function restoreFromCloud(
  code: string,
  baseUrl: string = apiBaseUrl(),
): Promise<BackupPayload> {
  const canonical = requireCode(codeForActiveProfile(code));
  const response = await request(baseUrl, '/v1/sync/vault', 'GET', authFor(canonical));
  if (response.status === 404) throw new SyncError('NO_CLOUD_COPY');
  if (!response.ok) throw new SyncError('SERVER');
  const data = (await response.json()) as { ciphertext?: unknown };
  if (typeof data.ciphertext !== 'string') throw new SyncError('SERVER');
  return decryptSnapshot(data.ciphertext, canonical);
}

export async function deleteCloudCopy(
  code: string,
  baseUrl: string = apiBaseUrl(),
): Promise<void> {
  const response = await request(baseUrl, '/v1/sync/vault', 'DELETE', authFor(codeForActiveProfile(code)));
  if (!response.ok && response.status !== 404) throw new SyncError('SERVER');
}

export async function registerPushToken(
  code: string,
  token: string,
  platform: 'android' | 'ios',
  baseUrl: string = apiBaseUrl(),
): Promise<void> {
  const response = await request(baseUrl, '/v1/sync/push-tokens', 'PUT', authFor(codeForActiveProfile(code)), {
    token,
    platform,
  });
  if (!response.ok) throw new SyncError('SERVER');
}
