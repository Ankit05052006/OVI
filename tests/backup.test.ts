import { describe, expect, it } from 'vitest';

import { base64ToBytes, bytesToBase64 } from '../src/lib/base64';
import {
  createEncryptedFile,
  decryptBytes,
  encryptBytes,
  openEncryptedFile,
} from '../src/lib/backup-crypto';
import { createBackupPayload, sanitizeBackupPayload } from '../src/lib/backup-format';
import type { CycleRecord, DayEntry } from '../src/lib/cycles';

const SALT = new Uint8Array(16).fill(7);
const IV = new Uint8Array(12).fill(3);
const ITERATIONS = 10_000;

const cycles: CycleRecord[] = [
  { id: 'cycle-2026-11-01', startDate: '2026-11-01', endDate: '2026-11-05' },
  { id: 'cycle-2026-11-29', startDate: '2026-11-29', endDate: null },
];

const entries: DayEntry[] = [
  {
    date: '2026-12-17',
    flow: 3,
    cramps: 1,
    mood: 3,
    energy: 3,
    sleep: 3,
    note: 'Felt fine today',
    updatedAt: '2026-12-17T10:00:00.000Z',
  },
];

describe('base64', () => {
  it('round-trips bytes of every length', () => {
    for (let length = 0; length < 40; length += 1) {
      const bytes = new Uint8Array(length).map((_, index) => (index * 37 + 11) % 256);
      expect(Array.from(base64ToBytes(bytesToBase64(bytes)))).toEqual(Array.from(bytes));
    }
  });

  it('rejects broken base64', () => {
    expect(() => base64ToBytes('abc')).toThrow();
    expect(() => base64ToBytes('ab$d')).toThrow();
  });
});

describe('encrypted backup', () => {
  it('encrypts and decrypts the same text', () => {
    const plain = JSON.stringify({ hello: 'world', note: 'Felt fine today' });
    const cipher = encryptBytes(plain, 'correct horse battery', SALT, IV, ITERATIONS);
    expect(new TextDecoder().decode(cipher)).not.toContain('Felt fine today');
    expect(decryptBytes(cipher, 'correct horse battery', SALT, IV, ITERATIONS)).toBe(plain);
  });

  it('builds a file that opens with the right passphrase only', () => {
    const payload = createBackupPayload(cycles, entries, '2026-12-17T10:00:00.000Z');
    const file = createEncryptedFile(JSON.stringify(payload), 'correct horse battery', SALT, IV, payload.exportedAt, ITERATIONS);
    const text = JSON.stringify(file);
    expect(text).not.toContain('Felt fine today');
    expect(text).not.toContain('cycle-2026-11-01');
    expect(openEncryptedFile(text, 'correct horse battery')).toBe(JSON.stringify(payload));
    expect(() => openEncryptedFile(text, 'wrong passphrase')).toThrow('WRONG_PASSPHRASE');
  });

  it('rejects files that are not backups', () => {
    expect(() => openEncryptedFile('not json', 'x')).toThrow('INVALID_BACKUP');
    expect(() => openEncryptedFile('{"format":"other"}', 'x')).toThrow('INVALID_BACKUP');
    const file = createEncryptedFile('{}', 'pass phrase', SALT, IV, '2026-12-17T10:00:00.000Z', ITERATIONS);
    expect(() => openEncryptedFile(JSON.stringify({ ...file, version: 2 }), 'pass phrase')).toThrow('INVALID_BACKUP');
    expect(() => openEncryptedFile(JSON.stringify({ ...file, iv: 'AAAA' }), 'pass phrase')).toThrow('INVALID_BACKUP');
  });
});

describe('backup payload checks', () => {
  it('keeps valid data and drops bad rows', () => {
    const payload = sanitizeBackupPayload({
      app: 'ovisphere',
      version: 1,
      exportedAt: '2026-12-17T10:00:00.000Z',
      cycles: [
        ...cycles,
        { id: '', startDate: '2026-12-01', endDate: null },
        { id: 'bad-date', startDate: '01-12-2026', endDate: null },
        { id: 'bad-end', startDate: '2026-12-01', endDate: '2026-11-01' },
        { id: 'dup', startDate: '2026-11-01', endDate: '2026-11-02' },
      ],
      entries: [
        ...entries,
        { date: 'bad', flow: 1 },
        { date: '2026-12-16', flow: 99, cramps: -5, mood: 2.4, energy: 'x', sleep: 1, note: 'a'.repeat(900) },
      ],
    });
    expect(payload.cycles).toHaveLength(2);
    expect(payload.entries).toHaveLength(2);
    const cleaned = payload.entries[1];
    expect(cleaned.flow).toBe(4);
    expect(cleaned.cramps).toBe(0);
    expect(cleaned.mood).toBe(2);
    expect(cleaned.energy).toBe(0);
    expect(cleaned.note).toHaveLength(500);
  });

  it('rejects payloads from another app or version', () => {
    expect(() => sanitizeBackupPayload(null)).toThrow('INVALID_BACKUP');
    expect(() => sanitizeBackupPayload({ app: 'other', version: 1, cycles: [], entries: [] })).toThrow('INVALID_BACKUP');
    expect(() => sanitizeBackupPayload({ app: 'ovisphere', version: 2, cycles: [], entries: [] })).toThrow('INVALID_BACKUP');
    expect(() => sanitizeBackupPayload({ app: 'ovisphere', version: 1, cycles: 'x', entries: [] })).toThrow('INVALID_BACKUP');
  });
});
