import { randomFillSync } from 'node:crypto';

import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('expo-crypto', () => ({
  getRandomBytes: (count: number) => new Uint8Array(randomFillSync(new Uint8Array(count))),
}));

import type { CycleRecord, DayEntry } from '../src/lib/cycles';
import { SyncError, deleteCloudCopy, encryptSnapshot, decryptSnapshot, restoreFromCloud, syncToCloud, apiBaseUrl } from '../src/lib/sync';
import {
  RECOVERY_ALPHABET,
  deriveAuthToken,
  generateRecoveryCode,
  normalizeRecoveryCode,
} from '../src/lib/sync-code';

const CODE = 'ABCD-EFGH-JKLM-NPQR';
const OTHER_CODE = 'ABCD-EFGH-JKLM-NPQS';

const cycles: CycleRecord[] = [{ id: 'cycle-2026-11-01', startDate: '2026-11-01', endDate: '2026-11-05' }];
const entries: DayEntry[] = [
  {
    date: '2026-12-17',
    flow: 2,
    cramps: 1,
    mood: 3,
    energy: 2,
    sleep: 3,
    note: 'Private note for sync',
    updatedAt: '2026-12-17T09:00:00.000Z',
  },
];

describe('recovery codes', () => {
  it('generates 4 groups of 4 clear characters', () => {
    const code = generateRecoveryCode((count) => new Uint8Array(count).fill(0));
    expect(code).toBe('AAAA-AAAA-AAAA-AAAA');
    const random = generateRecoveryCode((count) => new Uint8Array(randomFillSync(new Uint8Array(count))));
    expect(random).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    for (const char of random.replace(/-/g, '')) {
      expect(RECOVERY_ALPHABET).toContain(char);
      expect('01IO').not.toContain(char);
    }
  });

  it('normalises typing mistakes in case and spacing', () => {
    expect(normalizeRecoveryCode('abcd efgh jklm npqr')).toBe(CODE);
    expect(normalizeRecoveryCode(' abcd-efgh-jklm-npqr ')).toBe(CODE);
    expect(normalizeRecoveryCode('ABCDEFGHJKLMNPQR')).toBe(CODE);
  });

  it('rejects wrong lengths and unclear letters', () => {
    expect(normalizeRecoveryCode('')).toBeNull();
    expect(normalizeRecoveryCode('ABCD-EFGH-JKLM-NPQ')).toBeNull();
    expect(normalizeRecoveryCode('ABCD-EFGH-JKLM-NPQRX')).toBeNull();
    expect(normalizeRecoveryCode('ABCD-EFGH-JKLM-NPQI')).toBeNull();
    expect(normalizeRecoveryCode('ABCD-EFGH-JKLM-NPQ0')).toBeNull();
  });

  it('derives a stable server token that is not the code', () => {
    const token = deriveAuthToken(CODE);
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(deriveAuthToken('abcd efgh jklm npqr')).toBe(token);
    expect(deriveAuthToken(OTHER_CODE)).not.toBe(token);
    expect(token).not.toContain('ABCD');
    expect(() => deriveAuthToken('not-a-code')).toThrow('INVALID_CODE');
  });
});

describe('encrypted sync snapshot', () => {
  it('encrypts before upload and restores the same data with the code', () => {
    const text = encryptSnapshot(cycles, entries, CODE);
    expect(text).not.toContain('Private note for sync');
    expect(text).not.toContain('cycle-2026-11-01');
    expect(JSON.parse(text).format).toBe('ovisphere-backup');

    const payload = decryptSnapshot(text, CODE);
    expect(payload.cycles).toEqual(cycles);
    expect(payload.entries).toEqual(entries);
  });

  it('uses a fresh random salt and IV on every upload', () => {
    const first = JSON.parse(encryptSnapshot(cycles, entries, CODE));
    const second = JSON.parse(encryptSnapshot(cycles, entries, CODE));
    expect(first.salt).not.toBe(second.salt);
    expect(first.iv).not.toBe(second.iv);
    expect(first.ciphertext).not.toBe(second.ciphertext);
  });

  it('rejects a wrong code and a tampered snapshot', () => {
    const text = encryptSnapshot(cycles, entries, CODE);
    try {
      decryptSnapshot(text, OTHER_CODE);
      throw new Error('should fail');
    } catch (error) {
      expect(error).toBeInstanceOf(SyncError);
      expect((error as SyncError).code).toBe('WRONG_CODE');
    }
    const file = JSON.parse(text);
    file.ciphertext = `${file.ciphertext.slice(0, -4)}AAAA`;
    try {
      decryptSnapshot(JSON.stringify(file), CODE);
      throw new Error('should fail');
    } catch (error) {
      expect((error as SyncError).code === 'WRONG_CODE' || (error as SyncError).code === 'SERVER').toBe(true);
    }
  });
});

type FakeSpace = { revision: number; ciphertext: string | null };

function fakeFetch(options: { conflictOnce?: boolean; offline?: boolean } = {}) {
  const spaces = new Map<string, FakeSpace>();
  const calls: { method: string; baseRevision?: number }[] = [];
  const fetcher = async (url: string, init?: RequestInit) => {
    if (options.offline) throw new Error('network down');
    const token = String((init?.headers as Record<string, string>)?.Authorization ?? '').replace('Bearer ', '');
    const path = new URL(url).pathname;
    const method = init?.method ?? 'GET';
    const space = spaces.get(token);
    const json = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    if (path === '/v1/sync/register') {
      calls.push({ method });
      if (!space) {
        spaces.set(token, { revision: 0, ciphertext: null });
        return json(200, { created: true, revision: 0, hasVault: false });
      }
      return json(200, { created: false, revision: space.revision, hasVault: space.ciphertext !== null });
    }
    if (path === '/v1/sync/vault' && method === 'GET') {
      if (!space || space.ciphertext === null) return json(404, { detail: { code: 'NOT_FOUND' } });
      return json(200, { revision: space.revision, ciphertext: space.ciphertext, updatedAt: '2026-12-17T09:00:00Z' });
    }
    if (path === '/v1/sync/vault' && method === 'PUT') {
      const body = JSON.parse(String(init?.body)) as { baseRevision: number; ciphertext: string };
      calls.push({ method, baseRevision: body.baseRevision });
      if (!space) return json(404, { detail: { code: 'NOT_REGISTERED' } });
      if (options.conflictOnce && calls.filter((call) => call.method === 'PUT').length === 1) {
        space.revision += 4;
        return json(409, { detail: { code: 'CONFLICT', revision: space.revision } });
      }
      if (body.baseRevision !== space.revision) {
        return json(409, { detail: { code: 'CONFLICT', revision: space.revision } });
      }
      space.revision += 1;
      space.ciphertext = body.ciphertext;
      return json(200, { revision: space.revision, updatedAt: '2026-12-17T09:00:00Z' });
    }
    if (path === '/v1/sync/vault' && method === 'DELETE') {
      spaces.delete(token);
      return new Response(null, { status: 204 });
    }
    return json(404, { detail: { code: 'NOT_FOUND' } });
  };
  return { fetcher, spaces, calls };
}

describe('cloud sync with a fake server', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('reads the API URL from EXPO_PUBLIC_API_URL and trims slashes', () => {
    vi.stubEnv('EXPO_PUBLIC_API_URL', 'https://api.example.org///');
    expect(apiBaseUrl()).toBe('https://api.example.org');
    vi.stubEnv('EXPO_PUBLIC_API_URL', '');
    expect(apiBaseUrl()).toBe('');
  });

  it('uploads ciphertext, never plaintext, and restores it on another phone', async () => {
    const server = fakeFetch();
    vi.stubGlobal('fetch', server.fetcher);

    const revision = await syncToCloud(CODE, cycles, entries, 'https://api.test');
    expect(revision).toBe(1);
    const stored = [...server.spaces.values()][0];
    expect(stored.ciphertext).not.toContain('Private note for sync');
    expect(stored.ciphertext).not.toContain('cycle-');

    const payload = await restoreFromCloud(CODE, 'https://api.test');
    expect(payload.cycles).toEqual(cycles);
    expect(payload.entries).toEqual(entries);
  });

  it('keeps the phone as the source of truth on a conflict', async () => {
    const server = fakeFetch({ conflictOnce: true });
    vi.stubGlobal('fetch', server.fetcher);

    const revision = await syncToCloud(CODE, cycles, entries, 'https://api.test');
    expect(revision).toBe(5);
    expect(server.calls.filter((call) => call.method === 'PUT').map((call) => call.baseRevision)).toEqual([0, 4]);
    const payload = await restoreFromCloud(CODE, 'https://api.test');
    expect(payload.entries[0].note).toBe('Private note for sync');
  });

  it('reports offline and missing cloud copies without crashing', async () => {
    vi.stubGlobal('fetch', fakeFetch({ offline: true }).fetcher);
    await expect(syncToCloud(CODE, cycles, entries, 'https://api.test')).rejects.toMatchObject({ code: 'OFFLINE' });

    vi.stubGlobal('fetch', fakeFetch().fetcher);
    await expect(restoreFromCloud(CODE, 'https://api.test')).rejects.toMatchObject({ code: 'NO_CLOUD_COPY' });
    await expect(syncToCloud(CODE, cycles, entries, '')).rejects.toMatchObject({ code: 'NO_SERVER' });
    await expect(restoreFromCloud(CODE, '')).rejects.toMatchObject({ code: 'NO_SERVER' });
  });

  it('will not open a cloud copy with another code', async () => {
    const server = fakeFetch();
    vi.stubGlobal('fetch', server.fetcher);
    await syncToCloud(CODE, cycles, entries, 'https://api.test');
    await expect(restoreFromCloud(OTHER_CODE, 'https://api.test')).rejects.toMatchObject({ code: 'NO_CLOUD_COPY' });

    // Even if the server returned the other space's text, the code cannot decrypt it.
    const otherSpaceText = [...server.spaces.values()][0].ciphertext;
    await expect(Promise.resolve().then(() => decryptSnapshot(otherSpaceText ?? '', OTHER_CODE))).rejects.toMatchObject({
      code: 'WRONG_CODE',
    });
  });

  it('deletes the cloud copy', async () => {
    const server = fakeFetch();
    vi.stubGlobal('fetch', server.fetcher);
    await syncToCloud(CODE, cycles, entries, 'https://api.test');
    await deleteCloudCopy(CODE, 'https://api.test');
    await expect(restoreFromCloud(CODE, 'https://api.test')).rejects.toMatchObject({ code: 'NO_CLOUD_COPY' });
  });
});
