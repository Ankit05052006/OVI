import { sha256 } from '@noble/hashes/sha256';

export const CONTENT_MANIFEST_SCHEMA = 'ovisphere.content-manifest.v1';

export type ContentPackKind = 'recipes' | 'ingredients' | 'lessons' | 'quizzes' | 'schemes';

export type ContentPackEntry = {
  id: string;
  kind: ContentPackKind;
  version: number;
  language: string;
  region: string;
  file: string;
  sha256: string;
  bytes?: number;
};

export type ContentManifest = {
  schema: typeof CONTENT_MANIFEST_SCHEMA;
  packs: ContentPackEntry[];
};

export type PackCache = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

export type LoadPackResult<T> =
  | { ok: true; data: T; source: 'cache' | 'bundled' }
  | { ok: false; error: 'HASH_MISMATCH' | 'BAD_JSON' | 'MISSING_CONTENT' };

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

export function sha256Hex(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return bytesToHex(sha256(bytes));
}

export function cacheKeyFor(entry: Pick<ContentPackEntry, 'id' | 'version' | 'language'>): string {
  return `ovisphere.content.${entry.id}.v${entry.version}.${entry.language}`;
}

export function parseManifest(raw: unknown): ContentManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  if (value.schema !== CONTENT_MANIFEST_SCHEMA || !Array.isArray(value.packs)) return null;
  const packs: ContentPackEntry[] = [];
  for (const item of value.packs) {
    if (!item || typeof item !== 'object') return null;
    const p = item as Record<string, unknown>;
    if (
      typeof p.id !== 'string' ||
      typeof p.kind !== 'string' ||
      typeof p.version !== 'number' ||
      !Number.isInteger(p.version) ||
      p.version < 1 ||
      typeof p.language !== 'string' ||
      typeof p.region !== 'string' ||
      typeof p.file !== 'string' ||
      typeof p.sha256 !== 'string' ||
      !/^[0-9a-f]{64}$/.test(p.sha256)
    ) {
      return null;
    }
    packs.push({
      id: p.id,
      kind: p.kind as ContentPackKind,
      version: p.version,
      language: p.language,
      region: p.region,
      file: p.file,
      sha256: p.sha256,
      bytes: typeof p.bytes === 'number' ? p.bytes : undefined,
    });
  }
  return { schema: CONTENT_MANIFEST_SCHEMA, packs };
}

/**
 * Load a content pack.
 * 1. Try the offline cache. A cached pack is used only when the hash matches.
 * 2. Otherwise verify the bundled text against the manifest hash, then cache it.
 */
export async function loadContentPack<T>(
  entry: ContentPackEntry,
  bundledText: string | null,
  cache?: PackCache,
): Promise<LoadPackResult<T>> {
  const key = cacheKeyFor(entry);

  if (cache) {
    try {
      const cached = await cache.getItem(key);
      if (cached) {
        const parsed = JSON.parse(cached) as { sha256?: string; text?: string };
        if (parsed.sha256 === entry.sha256 && typeof parsed.text === 'string' && sha256Hex(parsed.text) === entry.sha256) {
          try {
            return { ok: true, data: JSON.parse(parsed.text) as T, source: 'cache' };
          } catch {
            return { ok: false, error: 'BAD_JSON' };
          }
        }
      }
    } catch {
      // Ignore a broken cache entry and fall back to the bundled pack.
    }
  }

  if (typeof bundledText !== 'string') return { ok: false, error: 'MISSING_CONTENT' };
  if (sha256Hex(bundledText) !== entry.sha256) return { ok: false, error: 'HASH_MISMATCH' };

  let data: T;
  try {
    data = JSON.parse(bundledText) as T;
  } catch {
    return { ok: false, error: 'BAD_JSON' };
  }

  if (cache) {
    try {
      await cache.setItem(key, JSON.stringify({ sha256: entry.sha256, text: bundledText }));
    } catch {
      // Cache write failure must not block use of the bundled pack.
    }
  }
  return { ok: true, data, source: 'bundled' };
}

export function verifyPackText(text: string, expectedSha256: string): boolean {
  return sha256Hex(text) === expectedSha256;
}
