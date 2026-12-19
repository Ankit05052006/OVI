import { describe, expect, it } from 'vitest';

import {
  addDays,
  addMonths,
  formatLongDate,
  formatMonthYear,
  fromISODate,
  getMonthMatrix,
  isSameDay,
  startOfMonth,
  toISODate,
} from '../src/lib/dates';

describe('date helpers', () => {
  it('round-trips an ISO date without timezone drift', () => {
    const date = new Date(2026, 11, 17);
    expect(toISODate(date)).toBe('2026-12-17');
    const back = fromISODate('2026-12-17');
    expect(back.getFullYear()).toBe(2026);
    expect(back.getMonth()).toBe(11);
    expect(back.getDate()).toBe(17);
  });

  it('adds days across month ends', () => {
    expect(toISODate(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
    expect(toISODate(addDays(new Date(2026, 11, 1), -1))).toBe('2026-11-30');
  });

  it('moves months from the first day', () => {
    const jan = startOfMonth(new Date(2026, 0, 15));
    expect(toISODate(jan)).toBe('2026-01-01');
    expect(toISODate(addMonths(jan, -1))).toBe('2025-12-01');
    expect(toISODate(addMonths(jan, 13))).toBe('2027-02-01');
  });

  it('builds a Monday-first month grid with 7 columns', () => {
    const weeks = getMonthMatrix(2026, 11); // December 2026 starts on Tuesday
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    const first = weeks[0];
    expect(first[0]).toBeNull();
    expect(first[1]).not.toBeNull();
    expect(toISODate(first[1] as Date)).toBe('2026-12-01');
    expect(first[6] !== null && toISODate(first[6]) === '2026-12-06').toBe(true);
    const days = weeks.flat().filter((day): day is Date => day !== null);
    expect(days).toHaveLength(31);
  });

  it('compares days and formats month names in three languages', () => {
    expect(isSameDay(new Date(2026, 11, 17, 9), new Date(2026, 11, 17, 22))).toBe(true);
    expect(isSameDay(new Date(2026, 11, 17), new Date(2026, 11, 18))).toBe(false);
    expect(formatMonthYear(new Date(2026, 11, 1), 'en')).toMatch(/December 2026/i);
    expect(formatMonthYear(new Date(2026, 11, 1), 'bn')).not.toBe(formatMonthYear(new Date(2026, 11, 1), 'en'));
    expect(formatLongDate(new Date(2026, 11, 17), 'hi').length).toBeGreaterThan(5);
  });
});
