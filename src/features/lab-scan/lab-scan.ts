// Lab report scan client. The photo goes to the server only to read the text.
// The reply is a draft: nothing is stored, and every value needs a human check.

export const LAB_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export type LabMimeType = (typeof LAB_MIME_TYPES)[number];

export const MAX_LAB_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_BASE64_CHARS = 8_000_000;
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_VALUES = 40;

export type LabScanValue = {
  testId: string;
  name: string;
  value: number;
  unit: string;
  referenceRange: string | null;
  lowConfidence: boolean;
};

export type LabScanDraft = {
  values: LabScanValue[];
  requiresConfirmation: true;
};

export type LabScanErrorCode =
  | 'NO_SERVER'
  | 'OFFLINE'
  | 'RATE_LIMITED'
  | 'OCR_NOT_CONFIGURED'
  | 'TOO_LARGE'
  | 'BAD_IMAGE'
  | 'SERVER';

export type LabScanResult =
  | { ok: true; draft: LabScanDraft }
  | { ok: false; code: LabScanErrorCode };

function apiBaseUrl(): string {
  return (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
}

export function isLabMimeType(value: unknown): value is LabMimeType {
  return typeof value === 'string' && (LAB_MIME_TYPES as ReadonlyArray<string>).includes(value);
}

/** Reads the photo type from the first bytes of the base64 data, when known. */
export function labMimeFromBase64(base64: string): LabMimeType | null {
  const data = base64.trim();
  if (data.startsWith('iVBORw0KGgo')) return 'image/png';
  if (data.startsWith('/9j/')) return 'image/jpeg';
  if (data.startsWith('UklGR')) return 'image/webp';
  return null;
}

/** Reads the photo type from a file name. */
export function labMimeFromFileName(fileName: string | null | undefined): LabMimeType | null {
  if (typeof fileName !== 'string') return null;
  const lower = fileName.trim().toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return null;
}

/** Estimates the decoded size of base64 data in bytes. */
export function base64ByteLength(base64: string): number {
  const data = base64.trim();
  if (!data) return 0;
  const padding = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((data.length * 3) / 4) - padding);
}

/** Checks a chosen photo before it is read or sent. */
export function checkLabImageFile(file: { type: string; size: number }): 'ok' | 'type' | 'size' {
  if (!isLabMimeType(file.type)) return 'type';
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > MAX_LAB_IMAGE_BYTES) return 'size';
  return 'ok';
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/** Keeps only clean draft values from a server reply. Always marks the draft for confirmation. */
export function sanitizeLabScanResponse(raw: unknown): LabScanDraft {
  const values: LabScanValue[] = [];
  const seen = new Set<string>();
  if (!raw || typeof raw !== 'object') return { values, requiresConfirmation: true };
  const list = (raw as { values?: unknown }).values;
  if (!Array.isArray(list)) return { values, requiresConfirmation: true };
  for (const item of list) {
    if (values.length >= MAX_VALUES) break;
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const testId = cleanText(row.testId, 60);
    const name = cleanText(row.name, 80);
    if (!testId || !name || seen.has(testId)) continue;
    if (typeof row.value !== 'number' || !Number.isFinite(row.value)) continue;
    if (row.value <= 0 || row.value > 100000) continue;
    const reference = cleanText(row.referenceRange, 40);
    seen.add(testId);
    values.push({
      testId,
      name,
      value: row.value,
      unit: cleanText(row.unit, 20),
      referenceRange: reference || null,
      lowConfidence: row.lowConfidence === true,
    });
  }
  return { values, requiresConfirmation: true };
}

function errorForStatus(status: number): LabScanErrorCode {
  if (status === 413) return 'TOO_LARGE';
  if (status === 422) return 'BAD_IMAGE';
  if (status === 429) return 'RATE_LIMITED';
  if (status === 503) return 'OCR_NOT_CONFIGURED';
  return 'SERVER';
}

export async function scanLabReport(
  imageBase64: string,
  mimeType: LabMimeType,
  options: { baseUrl?: string; fetchImpl?: typeof fetch } = {},
): Promise<LabScanResult> {
  const baseUrl = (options.baseUrl ?? apiBaseUrl()).trim().replace(/\/+$/, '');
  if (!baseUrl) return { ok: false, code: 'NO_SERVER' };
  const image = imageBase64.trim();
  if (!image) return { ok: false, code: 'BAD_IMAGE' };
  if (image.length > MAX_BASE64_CHARS) return { ok: false, code: 'TOO_LARGE' };
  if (!isLabMimeType(mimeType)) return { ok: false, code: 'BAD_IMAGE' };

  const doFetch = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  try {
    response = await doFetch(`${baseUrl}/v1/labs/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: image, mimeType }),
      signal: controller.signal,
    });
  } catch {
    return { ok: false, code: 'OFFLINE' };
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) return { ok: false, code: errorForStatus(response.status) };
  try {
    return { ok: true, draft: sanitizeLabScanResponse(await response.json()) };
  } catch {
    return { ok: false, code: 'SERVER' };
  }
}
