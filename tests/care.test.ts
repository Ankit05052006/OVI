import { describe, expect, it } from 'vitest';

import { SPICE_QUESTIONS, THALI_ITEMS } from '../src/features/games/content-extra';
import { scoreThali, THALI_GROUPS } from '../src/features/games/framework';
import {
  DAILY_LINES,
  PERIOD_CHECKLIST,
  PHONE_TIPS,
  RESCUE_STEPS,
  RITU_SEASONS,
  dailyLineFor,
  rituForPhase,
  unexpectedPeriodMessage,
} from '../src/features/care/care';
import { ALL_RECIPES } from '../src/features/kitchen/data';
import { buildPassport, fhirPassportBundle } from '../src/features/tools/logic';

describe('M2 recipe packs: Gujarat and Punjab', () => {
  it('adds 12 regional recipes with all three languages', () => {
    const gujarat = ALL_RECIPES.filter((r) => r.region === 'gujarat');
    const punjab = ALL_RECIPES.filter((r) => r.region === 'punjab');
    expect(gujarat).toHaveLength(6);
    expect(punjab).toHaveLength(6);
    for (const recipe of [...gujarat, ...punjab]) {
      expect(recipe.needs_review).toBe(true);
      expect(recipe.title.bn.length).toBeGreaterThan(1);
      expect(recipe.title.hi.length).toBeGreaterThan(1);
      expect(recipe.steps.length).toBeGreaterThanOrEqual(3);
      expect(recipe.reviewed_by).toBeNull();
    }
    expect(ALL_RECIPES.map((r) => r.id)).toContain('guj-dhokla');
    expect(ALL_RECIPES.map((r) => r.id)).toContain('pb-sarson-saag');
  });
});

describe('M3 new games', () => {
  it('scores a thali kindly and lists missing groups', () => {
    expect(THALI_GROUPS).toHaveLength(4);
    expect(THALI_ITEMS.some((item) => item.group === 'grain')).toBe(true);
    expect(THALI_ITEMS.some((item) => item.group === 'protein')).toBe(true);
    const empty = scoreThali([]);
    expect(empty.stars).toBe(1);
    expect(empty.messageKey).toBe('games.thaliStart');
    expect(empty.missing).toHaveLength(4);
    const two = scoreThali(['grain', 'protein']);
    expect(two.stars).toBe(2);
    expect(two.messageKey).toBe('games.thaliGood');
    const full = scoreThali(['grain', 'protein', 'veg', 'fruit', 'grain']);
    expect(full.stars).toBe(3);
    expect(full.messageKey).toBe('games.thaliGreat');
    expect(full.missing).toEqual([]);
  });

  it('has a spice quiz pool with real answers in three languages', () => {
    expect(SPICE_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    for (const q of SPICE_QUESTIONS) {
      expect(q.options.length).toBe(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(3);
      expect(q.question.bn.length).toBeGreaterThan(0);
      expect(q.question.hi.length).toBeGreaterThan(0);
      expect(q.why.bn.length).toBeGreaterThan(0);
      expect(q.why.hi.length).toBeGreaterThan(0);
    }
  });
});

describe('M7/M8 care hub', () => {
  it('has six ritu seasons mapped to cycle phases', () => {
    expect(RITU_SEASONS).toHaveLength(6);
    for (const season of RITU_SEASONS) {
      expect(season.body.bn.length).toBeGreaterThan(2);
      expect(season.body.hi.length).toBeGreaterThan(2);
    }
    expect(rituForPhase('menstrual', 7).id).toBe('barsha');
    expect(rituForPhase('menstrual', 1).id).toBe('shit');
    expect(rituForPhase('follicular', 3).id).toBe('basanta');
    expect(rituForPhase('ovulation', 5).id).toBe('grishma');
    expect(rituForPhase('luteal', 9).id).toBe('sharat');
    expect(rituForPhase('luteal', 12).id).toBe('hemanta');
  });

  it('has rescue steps, period checklist, phone tips and original daily lines', () => {
    expect(RESCUE_STEPS.length).toBeGreaterThanOrEqual(4);
    expect(PERIOD_CHECKLIST.length).toBeGreaterThanOrEqual(4);
    expect(PHONE_TIPS).toHaveLength(6);
    expect(DAILY_LINES.length).toBeGreaterThanOrEqual(4);
    for (const line of DAILY_LINES) {
      expect(line.text.bn.length).toBeGreaterThan(2);
      expect(line.text.hi.length).toBeGreaterThan(2);
      expect(line.source.en).toContain('Ovisphere');
    }
    expect(dailyLineFor('2026-12-22').id).toBe(dailyLineFor('2026-12-22').id);
  });

  it('builds an unexpected period message with the user code word', () => {
    expect(unexpectedPeriodMessage('en', 'Chai')).toContain('Chai');
    expect(unexpectedPeriodMessage('bn', 'চা')).toContain('চা');
    expect(unexpectedPeriodMessage('hi', '  ')).toContain('Chai');
    expect(unexpectedPeriodMessage('hi', 'चाय')).toContain('पीरियड');
  });
});

describe('M10 FHIR R4 export', () => {
  it('builds a draft FHIR R4 collection bundle without personal logs', () => {
    const entries = {
      '2026-12-18': { date: '2026-12-18', flow: 0, cramps: 0, mood: 3, energy: 2, sleep: 2, note: 'private', updatedAt: '2026-12-18T00:00:00.000Z' },
    };
    const passport = buildPassport([{ id: 'c1', startDate: '2026-11-20', endDate: '2026-11-24' }], entries, '2026-12-22');
    const bundle = fhirPassportBundle(passport, 'Asha');
    expect(bundle.resourceType).toBe('Bundle');
    expect(bundle.type).toBe('collection');
    expect(bundle.entry[0].resource.resourceType).toBe('Patient');
    expect(JSON.stringify(bundle)).not.toContain('private');
    const lmp = bundle.entry.find((e) => e.resource.id === 'last-period-start');
    expect(lmp?.resource.valueDateTime).toBe('2026-11-20');
    const mood = bundle.entry.find((e) => e.resource.id === 'avg-mood-14d');
    expect(mood?.resource.valueQuantity).toEqual({ value: 3, unit: 'score' });
    expect(bundle.meta.tag[0].code).toBe('draft-not-medically-reviewed');
  });
});
