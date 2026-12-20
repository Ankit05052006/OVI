import { createHash } from 'node:crypto';

import { describe, expect, it, vi } from 'vitest';

vi.mock('expo-crypto', () => ({
  randomUUID: () => 'test-salt',
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: async (_algorithm: string, text: string) =>
    createHash('sha256').update(text).digest('hex'),
}));

import { hashPin, needsPinRehash, verifyPin } from '../src/lib/pin';

describe('PIN storage', () => {
  it('uses PBKDF2-SHA256 with the stored salt and verifies the right PIN only', async () => {
    const hash = await hashPin('1234', 'salt-1');
    expect(hash).toMatch(/^pbkdf2-sha256\$210000\$[0-9a-f]{64}$/);
    expect(hash).not.toContain('1234');
    expect(needsPinRehash(hash)).toBe(false);
    await expect(verifyPin('1234', 'salt-1', hash)).resolves.toBe(true);
    await expect(verifyPin('0000', 'salt-1', hash)).resolves.toBe(false);
    await expect(verifyPin('1234', 'salt-2', hash)).resolves.toBe(false);
  });

  it('verifies old salted SHA-256 PIN hashes and marks them for upgrade', async () => {
    const legacy = createHash('sha256').update('old-salt:1234').digest('hex');
    expect(legacy).toHaveLength(64);
    expect(needsPinRehash(legacy)).toBe(true);
    await expect(verifyPin('1234', 'old-salt', legacy)).resolves.toBe(true);
    await expect(verifyPin('9999', 'old-salt', legacy)).resolves.toBe(false);
  });

  it('rejects malformed PBKDF2 records and invalid PINs', async () => {
    await expect(verifyPin('1234', 'salt', 'pbkdf2-sha256$100$abc')).resolves.toBe(false);
    await expect(verifyPin('1234', 'salt', 'pbkdf2-sha256$9999999$' + 'a'.repeat(64))).resolves.toBe(false);
    await expect(verifyPin('12', 'salt', await hashPin('1234', 'salt'))).resolves.toBe(false);
  });
});
