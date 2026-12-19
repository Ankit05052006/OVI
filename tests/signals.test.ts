import { describe, expect, it } from 'vitest';

import type { DayEntry } from '../src/lib/cycles';
import { activeGrants, grantIsActive, makeGrant, parseGrants, revokeGrant, signalFor } from '../src/lib/signals';

function entry(energy: number, mood: number, note = 'private note'): DayEntry {
  return { date: '2026-12-17', flow: 2, cramps: 1, mood, energy, sleep: 2, note, updatedAt: '2026-12-17T09:00:00.000Z' };
}

describe('share a signal', () => {
  it('picks a signal from energy and mood numbers only', () => {
    expect(signalFor(null)).toBe('steady');
    expect(signalFor(entry(1, 4))).toBe('rest');
    expect(signalFor(entry(3, 3))).toBe('bright');
    expect(signalFor(entry(2, 4))).toBe('steady');
    expect(signalFor(entry(3, 1))).toBe('steady');
  });

  it('makes a 3-day grant', () => {
    const grant = makeGrant('  Maa  ', 'bright', '2026-12-17', 'sig-1');
    expect(grant).toEqual({
      id: 'sig-1',
      recipient: 'Maa',
      signal: 'bright',
      createdOn: '2026-12-17',
      expiresOn: '2026-12-20',
      revoked: false,
    });
  });

  it('keeps a grant active until its expiry day', () => {
    const grant = makeGrant('Maa', 'rest', '2026-12-17', 'sig-1');
    expect(grantIsActive(grant, '2026-12-16')).toBe(false);
    expect(grantIsActive(grant, '2026-12-17')).toBe(true);
    expect(grantIsActive(grant, '2026-12-19')).toBe(true);
    expect(grantIsActive(grant, '2026-12-20')).toBe(false);
  });

  it('lists active grants and revokes them', () => {
    const a = makeGrant('Maa', 'rest', '2026-12-17', 'a');
    const b = makeGrant('Did', 'steady', '2026-12-10', 'b');
    expect(activeGrants([a, b], '2026-12-17')).toEqual([a]);
    const revoked = revokeGrant([a, b], 'a');
    expect(activeGrants(revoked, '2026-12-17')).toEqual([]);
    expect(revoked[0].revoked).toBe(true);
  });

  it('parses stored grants and drops bad rows', () => {
    const good = makeGrant('Maa', 'bright', '2026-12-17', 'a');
    const raw = JSON.stringify([
      good,
      { id: '', recipient: 'x', signal: 'rest', createdOn: '2026-12-17', expiresOn: '2026-12-20', revoked: false },
      { id: 'b', recipient: 'x', signal: 'angry', createdOn: '2026-12-17', expiresOn: '2026-12-20', revoked: false },
      { id: 'c', recipient: 'x', signal: 'rest', createdOn: 'bad', expiresOn: '2026-12-20', revoked: false },
      { id: 'd', recipient: 'x', signal: 'rest', createdOn: '2026-12-20', expiresOn: '2026-12-17', revoked: false },
    ]);
    expect(parseGrants(raw)).toEqual([good]);
    expect(parseGrants('not json')).toEqual([]);
    expect(parseGrants(null)).toEqual([]);
  });
});
