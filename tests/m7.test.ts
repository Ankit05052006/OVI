import { describe, expect, it } from 'vitest';

import { WORD_POOLS } from '../src/features/games/content-extra';
import { GAMES, gamesForLifeStage } from '../src/features/games/framework';
import {
  BAZAAR_SEASONS,
  PRODUCTS,
  REMEDIES,
  ROUTINES,
  SCHEMES,
} from '../src/features/tools/content';
import {
  addSavingsMonth,
  advancePayout,
  bazaarForMonth,
  budgetBasket,
  buildPassport,
  createSavingsGroup,
  guidesForMonth,
  moodAverage,
  moodLabel,
  nextPayoutMember,
  passportLines,
  recommendProduct,
  sanitizeSavings,
  savingsProgress,
  savingsTotal,
} from '../src/features/tools/logic';

const entry = (date: string, mood: number) => ({
  date,
  flow: 0,
  cramps: 0,
  mood,
  energy: 2,
  sleep: 2,
  note: '',
  updatedAt: '2026-12-19T00:00:00.000Z',
});

describe('remaining helper content', () => {
  it('has remedies, schemes, products, routines and seasons in three languages', () => {
    for (const item of [...REMEDIES, ...SCHEMES, ...PRODUCTS, ...ROUTINES]) {
      const texts = 'name' in item ? [item.name] : [];
      for (const l of texts) {
        expect(l.en.length).toBeGreaterThan(1);
        expect(l.bn.length).toBeGreaterThan(1);
        expect(l.hi.length).toBeGreaterThan(1);
      }
    }
    expect(BAZAAR_SEASONS.flatMap((s) => s.months).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(bazaarForMonth(1).id).toBe('winter');
    expect(guidesForMonth(10).length).toBeGreaterThan(0);
  });

  it('does not claim strong evidence for home remedies', () => {
    const strong = REMEDIES.filter((r) => r.evidence === 'good').map((r) => r.id);
    expect(strong).toEqual(['heating-pad', 'iron-food']);
  });
});

describe('budget basket', () => {
  it('stays within the budget and covers what it can', () => {
    const result = budgetBasket(80);
    expect(result.total).toBeLessThanOrEqual(80);
    expect(result.covered.length + result.missing.length).toBe(3);
    expect(result.missing).toEqual([]);
  });

  it('returns an empty basket for zero money', () => {
    const result = budgetBasket(0);
    expect(result.items).toEqual([]);
    expect(result.covered).toEqual([]);
  });
});

describe('sakhi savings', () => {
  it('tracks months, goal progress and payout turn', () => {
    let group = createSavingsGroup('Sakhi', 100, ['Anita', 'Sunita'], 600);
    expect(nextPayoutMember(group)).toBe('Anita');
    group = addSavingsMonth(group, ['Anita', 'Sunita', 'Nobody']);
    expect(savingsTotal(group)).toBe(200);
    expect(savingsProgress(group)).toBeCloseTo(0.33, 1);
    group = advancePayout(group);
    expect(nextPayoutMember(group)).toBe('Sunita');
    expect(addSavingsMonth(group, [])).toBe(group);
  });

  it('drops bad stored data', () => {
    expect(sanitizeSavings(null)).toBeNull();
    const cleaned = sanitizeSavings({ name: 'G', members: ['A'], monthly: -5, goal: 'x', months: [{ paidBy: ['A'], amount: 10 }] });
    expect(cleaned?.monthly).toBe(0);
    expect(cleaned?.goal).toBe(0);
  });
});

describe('passport and wellbeing', () => {
  const entries = { '2026-12-18': entry('2026-12-18', 3), '2026-12-19': entry('2026-12-19', 2) };

  it('computes mood average and label', () => {
    expect(moodAverage(entries)).toBe(2.5);
    expect(moodLabel(moodAverage(entries))).toBe('okay');
    expect(moodAverage({})).toBeNull();
    expect(moodLabel(null)).toBe('none');
    expect(moodLabel(4)).toBe('good');
    expect(moodLabel(1)).toBe('low');
  });

  it('builds a passport with translated labels', () => {
    const passport = buildPassport([{ id: 'c1', startDate: '2026-11-20', endDate: '2026-11-24' }], entries, '2026-12-19');
    expect(passport.periodStarts).toBe(1);
    expect(passport.lastPeriodStart).toBe('2026-11-20');
    const lines = passportLines(passport, {
      date: 'Date',
      starts: 'Starts',
      last: 'Last',
      symptoms: 'Days',
      mood: 'Mood',
      never: 'None',
    });
    expect(lines[0]).toBe('Date: 2026-12-19');
    expect(lines.some((l) => l.startsWith('Last: 2026-11-20'))).toBe(true);
  });

  it('suggests a period product kindly', () => {
    expect(recommendProduct({ flow: 'medium', insertion: 'no', budget: 'low' })).toBe('cloth');
    expect(recommendProduct({ flow: 'medium', insertion: 'yes', budget: 'medium' })).toBe('cup');
    expect(recommendProduct({ flow: 'light', insertion: 'yes', budget: 'low' })).toBe('tampon');
    expect(recommendProduct({ flow: 'heavy', insertion: 'yes', budget: 'medium' })).toBe('pad');
  });
});

describe('extra games', () => {
  it('adds word play and proverb to the game list', () => {
    expect(GAMES.map((g) => g.id)).toContain('word-play');
    expect(GAMES.map((g) => g.id)).toContain('proverb');
    expect(gamesForLifeStage(['girl']).some((g) => g.id === 'word-play')).toBe(true);
    expect(gamesForLifeStage(['senior']).some((g) => g.id === 'proverb')).toBe(true);
    expect(WORD_POOLS['word-play'].length).toBeGreaterThanOrEqual(4);
    expect(WORD_POOLS.proverb.length).toBeGreaterThanOrEqual(4);
    for (const q of [...WORD_POOLS['word-play'], ...WORD_POOLS.proverb]) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
    }
  });
});
