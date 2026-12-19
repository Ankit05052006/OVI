import { describe, expect, it } from 'vitest';

import { daysBetween, eachDay, formatDateRange } from '../src/lib/dates';

describe('date ranges', () => {
  it('counts days between ISO dates', () => {
    expect(daysBetween('2026-12-01', '2026-12-05')).toBe(4);
    expect(daysBetween('2026-12-05', '2026-12-01')).toBe(-4);
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1);
  });

  it('lists every day in a range', () => {
    expect(eachDay('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
    expect(eachDay('2026-12-01', '2026-12-01')).toEqual(['2026-12-01']);
  });

  it('formats a range inside one month', () => {
    expect(formatDateRange('2027-01-14', '2027-01-16', 'en')).toBe('14–16 Jan');
    expect(formatDateRange('2027-01-14', '2027-01-14', 'en')).toBe('14 Jan');
  });

  it('formats a range across months and years', () => {
    expect(formatDateRange('2027-01-28', '2027-02-02', 'en')).toBe('28 Jan – 2 Feb');
    expect(formatDateRange('2026-12-30', '2027-01-02', 'en')).toBe('30 Dec 2026 – 2 Jan 2027');
  });

  it('uses the chosen language', () => {
    const en = formatDateRange('2027-01-14', '2027-01-16', 'en');
    expect(formatDateRange('2027-01-14', '2027-01-16', 'bn')).not.toBe(en);
    expect(formatDateRange('2027-01-14', '2027-01-16', 'hi')).not.toBe(en);
  });
});
