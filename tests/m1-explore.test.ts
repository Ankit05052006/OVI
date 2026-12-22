import { describe, expect, it } from 'vitest';

import {
  EXPLORE_MODULES,
  STAGE_PRIORITY,
  availableExploreModules,
  forYouModules,
  orderExploreModules,
} from '../src/features/explore/explore';
import {
  LOOP_CARDS,
  MY_TIME_SECONDS,
  completeLoopCard,
  createLoopState,
  dayPartForHour,
  orderedLoopCards,
  oviKeyForPart,
  sanitizeLoopState,
  skipLoopCard,
  visibleLoopCards,
} from '../src/features/daily-loop/daily-loop';
import {
  createDefaultGarden,
  logWaterGlass,
  nextPlant,
  recordGardenAction,
} from '../src/features/garden/garden';
import { isFeatureEnabled } from '../src/config/flags';
import { sanitizeSettings } from '../src/lib/settings';

describe('explore hub', () => {
  it('has a card for every module and every card opens a real route', () => {
    expect(EXPLORE_MODULES.length).toBeGreaterThanOrEqual(15);
    const ids = EXPLORE_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const module of EXPLORE_MODULES) {
      expect(module.href.startsWith('/')).toBe(true);
      expect(module.titleKey.length).toBeGreaterThan(0);
      expect(module.bodyKey.length).toBeGreaterThan(0);
    }
  });

  it('orders cards by life stage with a priority list for every stage', () => {
    const stages = ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior', 'village'] as const;
    for (const stage of stages) {
      expect(STAGE_PRIORITY[stage].length, stage).toBeGreaterThan(0);
    }
    const senior = orderExploreModules(EXPLORE_MODULES, ['senior']);
    expect(senior[0].id).toBe('garden');
    const village = orderExploreModules(EXPLORE_MODULES, ['village']);
    expect(village[0].id).toBe('kitchen');
    expect(village[1].id).toBe('garden');
    const girl = orderExploreModules(EXPLORE_MODULES, ['girl']);
    expect(girl[0].id).toBe('games');
    // With no picked stage the catalog order is kept.
    expect(orderExploreModules(EXPLORE_MODULES, []).map((m) => m.id)).toEqual(
      EXPLORE_MODULES.map((m) => m.id),
    );
  });

  it('splits cards into "For you" and the rest for the picked stages', () => {
    const ordered = orderExploreModules(EXPLORE_MODULES, ['girl']);
    const { forYou, more } = forYouModules(ordered, ['girl']);
    const forYouIds = forYou.map((m) => m.id);
    const moreIds = more.map((m) => m.id);
    expect(forYouIds).toContain('games');
    expect(forYouIds).not.toContain('office');
    expect(moreIds).toContain('office');
    expect([...forYouIds, ...moreIds].sort()).toEqual(
      ordered.map((m) => m.id).sort(),
    );
  });

  it('lists only modules that are enabled in the build', () => {
    const release = availableExploreModules();
    expect(release.some((m) => m.id === 'garden')).toBe(true);
    expect(release.some((m) => m.id === 'kitchen')).toBe(true);
    const allOff = availableExploreModules(
      Object.fromEntries(EXPLORE_MODULES.map((m) => [m.flag, false])),
    );
    expect(allOff).toEqual([]);
  });

  it('enables every flag for development and demo builds', () => {
    process.env.EXPO_PUBLIC_PREVIEW_FEATURES = '1';
    try {
      expect(isFeatureEnabled('community')).toBe(true);
      expect(isFeatureEnabled('office')).toBe(true);
    } finally {
      delete process.env.EXPO_PUBLIC_PREVIEW_FEATURES;
    }
  });
});

describe('village and low-literacy life stage', () => {
  it('is stored with the other life stages', () => {
    expect(sanitizeSettings({ lifeStage: ['village', 'senior'] }).lifeStage).toEqual([
      'village',
      'senior',
    ]);
  });
});

describe('garden logic for M1', () => {
  it('never wilts: rest gives rest blooms and actions unlock plants', () => {
    let garden = createDefaultGarden();
    const rest = recordGardenAction(garden, 'rest', '2026-12-22');
    garden = rest.state;
    expect(garden.restBlooms).toBe(1);
    expect(rest.awarded).toBe(2);
    expect(nextPlant(garden)?.plant.id).toBe('sprout');
    expect(nextPlant(garden)?.remaining).toBe(1);
    // Same action twice in a day gives no extra points.
    expect(recordGardenAction(garden, 'rest', '2026-12-22').awarded).toBe(0);
    const stretch = recordGardenAction(garden, 'stretch', '2026-12-22');
    garden = stretch.state;
    expect(stretch.unlockedPlant?.id).toBe('sprout');
    expect(garden.unlocked).toContain('sprout');
    // Water counts glasses up to 8 and keeps the day.
    for (let i = 0; i < 10; i += 1) garden = logWaterGlass(garden, '2026-12-22').state;
    expect(garden.water['2026-12-22']).toBe(8);
  });
});

describe('daily loop', () => {
  it('maps hours to day parts and picks an Ovi line', () => {
    expect(dayPartForHour(7)).toBe('morning');
    expect(dayPartForHour(13)).toBe('afternoon');
    expect(dayPartForHour(19)).toBe('evening');
    expect(dayPartForHour(23)).toBe('night');
    expect(dayPartForHour(2)).toBe('night');
    expect(oviKeyForPart('morning')).toBe('ovi.morning');
    expect(oviKeyForPart('night')).toBe('ovi.night');
  });

  it('orders the same six cards for the time of day', () => {
    for (const part of ['morning', 'afternoon', 'evening', 'night'] as const) {
      const ordered = orderedLoopCards(part);
      expect(ordered).toHaveLength(LOOP_CARDS.length);
      expect([...ordered].sort()).toEqual([...LOOP_CARDS].sort());
    }
    expect(orderedLoopCards('morning')[0]).toBe('checkin');
    expect(orderedLoopCards('evening')[0]).toBe('quiz');
    expect(orderedLoopCards('night')[0]).toBe('winddown');
    expect(MY_TIME_SECONDS).toBe(900);
  });

  it('skips and completes cards for today only', () => {
    const today = createLoopState('2026-12-22');
    const skipped = skipLoopCard(today, 'cook');
    expect(visibleLoopCards('morning', skipped)).not.toContain('cook');
    expect(visibleLoopCards('morning', skipped)).toContain('checkin');
    const done = completeLoopCard(skipped, 'winddown');
    expect(done.done).toContain('winddown');
    expect(done.skipped).toContain('cook');
    // A stored state from another day starts fresh.
    expect(sanitizeLoopState({ date: '2026-12-21', skipped: ['cook'], done: [] }, '2026-12-22')).toEqual(
      createLoopState('2026-12-22'),
    );
    expect(sanitizeLoopState({ date: '2026-12-22', skipped: ['cook', 'nope'], done: ['cook', 'quiz'] }, '2026-12-22')).toEqual({
      date: '2026-12-22',
      skipped: ['cook'],
      done: ['quiz'],
    });
  });
});
