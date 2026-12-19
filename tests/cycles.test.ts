import { describe, expect, it } from 'vitest';

import {
  effectiveEndDate,
  endPeriod,
  findCycleForDate,
  isDateInOpenCycle,
  periodLengthDays,
  removeCycle,
  startPeriod,
  visiblePeriodDates,
  type CycleRecord,
} from '../src/lib/cycles';

const TODAY = '2026-12-17';

describe('cycle records', () => {
  it('starts a period and keeps it open', () => {
    const cycles = startPeriod([], '2026-12-10');
    expect(cycles).toEqual([{ id: 'cycle-2026-12-10', startDate: '2026-12-10', endDate: null }]);
  });

  it('ignores a start on a day that is already in a period', () => {
    const cycles: CycleRecord[] = [{ id: 'cycle-2026-12-10', startDate: '2026-12-10', endDate: '2026-12-14' }];
    expect(startPeriod(cycles, '2026-12-12')).toEqual(cycles);
  });

  it('closes an older open period the day before a new start', () => {
    const cycles = startPeriod([{ id: 'cycle-2026-11-01', startDate: '2026-11-01', endDate: null }], '2026-11-29');
    expect(cycles).toHaveLength(2);
    expect(cycles[0]).toEqual({ id: 'cycle-2026-11-01', startDate: '2026-11-01', endDate: '2026-11-10' });
    expect(cycles[1]).toEqual({ id: 'cycle-2026-11-29', startDate: '2026-11-29', endDate: null });
  });

  it('drops an open period that starts after a new start', () => {
    const cycles = startPeriod([{ id: 'cycle-2026-12-10', startDate: '2026-12-10', endDate: null }], '2026-12-05');
    expect(cycles).toEqual([{ id: 'cycle-2026-12-05', startDate: '2026-12-05', endDate: null }]);
  });

  it('ignores a start inside the 10-day window of an open period', () => {
    const cycles: CycleRecord[] = [{ id: 'cycle-2026-12-10', startDate: '2026-12-10', endDate: null }];
    expect(startPeriod(cycles, '2026-12-18')).toEqual(cycles);
  });

  it('ends an open period on the chosen day', () => {
    const cycles = endPeriod([{ id: 'cycle-2026-12-10', startDate: '2026-12-10', endDate: null }], '2026-12-14');
    expect(cycles[0].endDate).toBe('2026-12-14');
  });

  it('does not change closed periods when ending', () => {
    const cycles: CycleRecord[] = [{ id: 'cycle-2026-12-01', startDate: '2026-12-01', endDate: '2026-12-05' }];
    expect(endPeriod(cycles, '2026-12-08')).toEqual(cycles);
  });

  it('removes a period by id', () => {
    const cycles: CycleRecord[] = [
      { id: 'a', startDate: '2026-11-01', endDate: '2026-11-05' },
      { id: 'b', startDate: '2026-12-01', endDate: null },
    ];
    expect(removeCycle(cycles, 'a')).toEqual([cycles[1]]);
  });

  it('shows an open period up to today, capped at 10 days', () => {
    const open: CycleRecord = { id: 'x', startDate: '2026-12-10', endDate: null };
    expect(effectiveEndDate(open, TODAY)).toBe('2026-12-17');
    expect(effectiveEndDate(open, '2026-12-30')).toBe('2026-12-19');
    expect(effectiveEndDate({ ...open, endDate: '2026-12-13' }, TODAY)).toBe('2026-12-13');
  });

  it('finds the cycle for a day and marks visible days', () => {
    const cycles: CycleRecord[] = [
      { id: 'a', startDate: '2026-11-01', endDate: '2026-11-05' },
      { id: 'b', startDate: '2026-12-15', endDate: null },
    ];
    expect(findCycleForDate(cycles, '2026-11-03', TODAY)?.id).toBe('a');
    expect(findCycleForDate(cycles, '2026-11-20', TODAY)).toBeNull();
    expect(findCycleForDate(cycles, '2026-12-17', TODAY)?.id).toBe('b');
    expect(isDateInOpenCycle(cycles[1], '2026-12-16', TODAY)).toBe(true);
    expect(isDateInOpenCycle(cycles[0], '2026-11-03', TODAY)).toBe(false);
    const days = visiblePeriodDates(cycles, TODAY);
    expect(days.has('2026-11-01')).toBe(true);
    expect(days.has('2026-11-05')).toBe(true);
    expect(days.has('2026-11-06')).toBe(false);
    expect(days.has('2026-12-17')).toBe(true);
    expect(days.has('2026-12-18')).toBe(false);
    expect(periodLengthDays(cycles[0], TODAY)).toBe(5);
  });
});
