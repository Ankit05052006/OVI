import { describe, expect, it } from 'vitest';

import {
  OFFICE_MOVES,
  RIGHTS_CHECKLIST,
  burnoutCheck,
  isValidOrgId,
  leaveMessage,
} from '../src/features/office/office';

describe('office helpers', () => {
  it('has safe desk moves and rights in all languages', () => {
    expect(OFFICE_MOVES.length).toBeGreaterThanOrEqual(3);
    for (const move of OFFICE_MOVES) {
      expect(move.minutes).toBeGreaterThan(0);
      expect(move.name.en.length).toBeGreaterThan(1);
      expect(move.name.bn.length).toBeGreaterThan(1);
      expect(move.name.hi.length).toBeGreaterThan(1);
    }
    expect(RIGHTS_CHECKLIST.some((item) => item.id === 'equal-pay')).toBe(true);
  });

  it('writes a leave note in each language', () => {
    expect(leaveMessage({ days: 2, reason: 'health check-up', language: 'en' })).toContain('2 days');
    expect(leaveMessage({ days: 1, reason: '', language: 'en' })).toContain('1 day of leave');
    expect(leaveMessage({ days: 3, reason: '', language: 'bn' })).toContain('3 দিন');
    expect(leaveMessage({ days: 3, reason: 'जाँच', language: 'hi' })).toContain('3 दिन');
    expect(leaveMessage({ days: 99, reason: '', language: 'en' })).toContain('30 days');
  });

  it('gives a kind burnout hint with no diagnosis', () => {
    expect(burnoutCheck([0, 0, 0, 0])).toBe('fresh');
    expect(burnoutCheck([1, 1, 1, 1])).toBe('tired');
    expect(burnoutCheck([3, 3, 3, 3])).toBe('stretched');
  });

  it('validates organisation codes', () => {
    expect(isValidOrgId('acme-1')).toBe(true);
    expect(isValidOrgId('ab')).toBe(false);
    expect(isValidOrgId('bad org')).toBe(false);
    expect(isValidOrgId('a'.repeat(41))).toBe(false);
  });
});
