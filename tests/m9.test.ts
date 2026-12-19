import { describe, expect, it } from 'vitest';

import {
  ASHA_CARDS,
  CIRCLES,
  DIRECTORY,
  GUIDELINES,
  addVisit,
  adjustPadStock,
  canUseCommunity,
  filterDirectory,
  sanitizeVisits,
  screenPostText,
  visitsDue,
} from '../src/features/community/community';

describe('community safety rules', () => {
  it('blocks minors from the community space', () => {
    expect(canUseCommunity(['girl'])).toBe(false);
    expect(canUseCommunity(['girl', 'woman'])).toBe(false);
    expect(canUseCommunity(['woman'])).toBe(true);
    expect(canUseCommunity(['homemaker', 'mother'])).toBe(true);
    expect(canUseCommunity([])).toBe(true);
  });

  it('screens posts before sending', () => {
    expect(screenPostText('Short').allowed).toBe(false);
    expect(screenPostText('Call me 98765 43210 please').allowed).toBe(false);
    expect(screenPostText('See https://example.com now').allowed).toBe(false);
    expect(screenPostText('You are stupid and rude').allowed).toBe(false);
    expect(screenPostText('I want to sell cheap medicine here').allowed).toBe(false);
    expect(screenPostText('Your story helped me feel less alone today.').allowed).toBe(true);
  });

  it('has five circles and clear guidelines in three languages', () => {
    expect(CIRCLES).toHaveLength(5);
    expect(GUIDELINES.length).toBeGreaterThanOrEqual(4);
    for (const line of GUIDELINES) {
      expect(line.en.length).toBeGreaterThan(2);
      expect(line.bn.length).toBeGreaterThan(2);
      expect(line.hi.length).toBeGreaterThan(2);
    }
  });
});

describe('directory, pad bank and ASHA toolkit', () => {
  it('filters the directory safely', () => {
    expect(filterDirectory(DIRECTORY, { kind: 'all' }).length).toBe(DIRECTORY.length);
    const womenOnly = filterDirectory(DIRECTORY, { womenOnly: true });
    expect(womenOnly.every((e) => e.womenOnly)).toBe(true);
    expect(filterDirectory(DIRECTORY, { ruralSafe: true }).every((e) => e.ruralSafe)).toBe(true);
    expect(filterDirectory(DIRECTORY, { kind: 'ngo' }).map((e) => e.id)).toEqual(['local-ngo']);
  });

  it('keeps pad stock within bounds', () => {
    expect(adjustPadStock(0, -5)).toBe(0);
    expect(adjustPadStock(5, -5)).toBe(0);
    expect(adjustPadStock(995, 20)).toBe(999);
    expect(adjustPadStock(10, 5)).toBe(15);
  });

  it('saves visit notes and finds due follow-ups', () => {
    let visits = addVisit([], { dateISO: '2026-12-01', note: '  Checked BP  ', followUpISO: '2026-12-10' }, 'v1');
    visits = addVisit(visits, { dateISO: '2026-12-02', note: 'Routine', followUpISO: null }, 'v2');
    expect(visits[0].note).toBe('Checked BP');
    expect(visitsDue(visits, '2026-12-09')).toHaveLength(0);
    expect(visitsDue(visits, '2026-12-10').map((v) => v.id)).toEqual(['v1']);
    expect(sanitizeVisits([{ id: 1 }, { id: 'ok', dateISO: '2026-12-01', note: 'x', followUpISO: null }])).toHaveLength(1);
    expect(sanitizeVisits(null)).toEqual([]);
    expect(ASHA_CARDS.length).toBeGreaterThanOrEqual(3);
  });
});
