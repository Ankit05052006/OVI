import { describe, expect, it } from 'vitest';

import {
  createDefaultGarden,
  hasCollected,
  logWaterGlass,
  nextPlant,
  recordGardenAction,
  sanitizeGarden,
} from '../src/features/garden/garden';
import { clampDailyTimes, MAX_DAILY_NOTIFICATIONS } from '../src/lib/reminders-core';
import { decryptLocal, encryptLocal, keyFromBase64, keyToBase64 } from '../src/lib/secure-codec';

describe('wellness garden', () => {
  it('rewards an action once per day', () => {
    let state = createDefaultGarden();
    const first = recordGardenAction(state, 'water', '2026-12-19');
    expect(first.awarded).toBe(1);
    expect(first.state.points).toBe(1);
    state = first.state;
    const again = recordGardenAction(state, 'water', '2026-12-19');
    expect(again.awarded).toBe(0);
    expect(again.state).toBe(state);
    expect(hasCollected(state, 'water', '2026-12-19')).toBe(true);
    const nextDay = recordGardenAction(state, 'water', '2026-12-20');
    expect(nextDay.awarded).toBe(1);
  });

  it('unlocks plants through use and never removes points', () => {
    let state = createDefaultGarden();
    state = recordGardenAction(state, 'checkin', '2026-12-17').state;
    const second = recordGardenAction(state, 'stretch', '2026-12-17');
    expect(second.unlockedPlant?.id).toBe('sprout');
    expect(second.state.unlocked).toContain('sprout');
    state = second.state;
    for (let i = 0; i < 10; i += 1) {
      state = recordGardenAction(state, 'learn', `2026-12-${String(i + 1).padStart(2, '0')}`).state;
    }
    expect(state.points).toBeGreaterThan(2);
    expect(state.unlocked).toContain('marigold');
    expect(state.unlocked).toContain('tulsi');
    expect(nextPlant(state)?.plant.id).toBe('mango');
  });

  it('gives rest blooms on rest days', () => {
    let state = recordGardenAction(createDefaultGarden(), 'rest', '2026-12-19').state;
    expect(state.restBlooms).toBe(1);
    expect(state.points).toBe(2);
    state = recordGardenAction(state, 'rest', '2026-12-20').state;
    expect(state.restBlooms).toBe(2);
  });

  it('counts water glasses up to 8 a day', () => {
    let state = createDefaultGarden();
    const first = logWaterGlass(state, '2026-12-19');
    expect(first.awarded).toBe(1);
    state = first.state;
    for (let i = 0; i < 9; i += 1) {
      const result = logWaterGlass(state, '2026-12-19');
      state = result.state;
    }
    expect(state.water['2026-12-19']).toBe(8);
  });

  it('cleans bad stored data without punishment', () => {
    expect(sanitizeGarden(null)).toEqual(createDefaultGarden());
    const cleaned = sanitizeGarden({ points: -10, actions: { water: -4, rest: 2 }, unlocked: ['fake', 'sprout'], restBlooms: -1 });
    expect(cleaned.points).toBe(0);
    expect(cleaned.actions.water).toBe(0);
    expect(cleaned.actions.rest).toBe(2);
    expect(cleaned.unlocked).toEqual(['sprout']);
    expect(cleaned.restBlooms).toBe(0);
  });
});

describe('encrypted local storage codec', () => {
  const key = new Uint8Array(32).fill(7);
  const otherKey = new Uint8Array(32).fill(9);
  const iv = new Uint8Array(12).fill(3);

  it('encrypts and decrypts personal data', () => {
    const encrypted = encryptLocal('{"points":5}', key, iv);
    expect(encrypted).not.toContain('points');
    expect(decryptLocal(encrypted, key)).toBe('{"points":5}');
  });

  it('rejects a wrong key or bad data', () => {
    const encrypted = encryptLocal('secret', key, iv);
    expect(() => decryptLocal(encrypted, otherKey)).toThrow();
    expect(() => decryptLocal('not json', key)).toThrow('BAD_LOCAL_DATA');
    expect(() => decryptLocal('{"format":"other"}', key)).toThrow('BAD_LOCAL_DATA');
  });

  it('round-trips the device key in base64', () => {
    expect(keyFromBase64(keyToBase64(key))).toEqual(key);
    expect(keyFromBase64('abcd')).toBeNull();
  });
});

describe('notification budget', () => {
  it('allows at most 3 notifications a day', () => {
    expect(clampDailyTimes(['09:00', '12:00', '18:00', '21:00'])).toEqual(['09:00', '12:00', '18:00']);
    expect(clampDailyTimes(['09:00', '09:00', 'bad', '25:99'])).toEqual(['09:00']);
    expect(clampDailyTimes([])).toHaveLength(0);
    expect(MAX_DAILY_NOTIFICATIONS).toBe(3);
  });
});
