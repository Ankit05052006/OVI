import { describe, expect, it } from 'vitest';

import { buildReminderPlan, isReminderTime, nextReminderAt, parseReminderTime } from '../src/lib/reminders-core';
import type { Prediction } from '../src/lib/prediction';

const learning: Prediction = { status: 'learning', periodsLogged: 1, periodsNeeded: 2 };

const ready: Prediction = {
  status: 'ready',
  nextStartLow: '2027-01-14',
  nextStartHigh: '2027-01-16',
  medianCycleLength: 28,
  shortestCycle: 27,
  longestCycle: 29,
  irregular: false,
  typicalPeriodLength: 5,
  cyclesUsed: 2,
};

describe('reminder plan', () => {
  it('checks and parses times', () => {
    expect(isReminderTime('09:00')).toBe(true);
    expect(isReminderTime('23:59')).toBe(true);
    expect(isReminderTime('24:00')).toBe(false);
    expect(isReminderTime('9:00')).toBe(false);
    expect(parseReminderTime('18:30')).toEqual({ hours: 18, minutes: 30 });
  });

  it('finds the next clock time', () => {
    const morning = new Date(2026, 11, 17, 8, 0);
    expect(nextReminderAt(morning, '09:00').getTime()).toBe(new Date(2026, 11, 17, 9, 0).getTime());
    const evening = new Date(2026, 11, 17, 21, 30);
    expect(nextReminderAt(evening, '09:00').getTime()).toBe(new Date(2026, 11, 18, 9, 0).getTime());
    const exact = new Date(2026, 11, 17, 9, 0);
    expect(nextReminderAt(exact, '09:00').getTime()).toBe(new Date(2026, 11, 18, 9, 0).getTime());
  });

  it('sets the period heads-up 2 days before a predicted start', () => {
    const plan = buildReminderPlan({
      remindersEnabled: true,
      reminderTime: '18:00',
      periodReminderEnabled: true,
      prediction: ready,
      todayISO: '2026-12-17',
    });
    expect(plan).toEqual({ dailyEnabled: true, time: '18:00', periodDateISO: '2027-01-12' });
  });

  it('skips the period heads-up without a prediction or when it is too late', () => {
    const noPrediction = buildReminderPlan({
      remindersEnabled: false,
      reminderTime: '09:00',
      periodReminderEnabled: true,
      prediction: learning,
      todayISO: '2026-12-17',
    });
    expect(noPrediction.periodDateISO).toBeNull();

    const tooLate = buildReminderPlan({
      remindersEnabled: false,
      reminderTime: '09:00',
      periodReminderEnabled: true,
      prediction: { ...ready, nextStartLow: '2026-12-18', nextStartHigh: '2026-12-20' },
      todayISO: '2026-12-17',
    });
    expect(tooLate.periodDateISO).toBeNull();
  });

  it('falls back to the default time for a bad value', () => {
    const plan = buildReminderPlan({
      remindersEnabled: true,
      reminderTime: 'soon',
      periodReminderEnabled: false,
      prediction: ready,
      todayISO: '2026-12-17',
    });
    expect(plan.time).toBe('09:00');
  });
});
