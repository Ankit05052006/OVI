import * as Crypto from 'expo-crypto';

import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import { deriveAuthToken, normalizeRecoveryCode } from '@/lib/sync-code';

// Community reports need a bearer token so the server can count one report per
// reporter. Use the sync token when it exists; otherwise keep a random device
// token in encrypted local storage. The server stores only its SHA-256 hash.
const REPORT_TOKEN_KEY = 'ovisphere.report-token.v1';
const TOKEN_PATTERN = /^[0-9a-f]{64}$/;

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

export async function getReportToken(syncCode: string | null): Promise<string> {
  const normalized = syncCode ? normalizeRecoveryCode(syncCode) : null;
  if (normalized) return deriveAuthToken(normalized);
  const stored = await secureGetJson<unknown>(REPORT_TOKEN_KEY).catch(() => null);
  if (typeof stored === 'string' && TOKEN_PATTERN.test(stored)) return stored;
  const token = bytesToHex(Crypto.getRandomBytes(32));
  await secureSetJson(REPORT_TOKEN_KEY, token).catch(() => {});
  return token;
}
