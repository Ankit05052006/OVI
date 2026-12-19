import { describe, expect, it } from 'vitest';

import type { CycleRecord, DayEntry } from '../src/lib/cycles';
import { findWarningFlags } from '../src/lib/warning-signs';

function entry(date: string, flow: number): DayEntry {
  return { date, flow, cramps: 0, mood: 2, energy: 2, sleep: 2, note: '', updatedAt: `${date}T09:00:00.000Z` };
}

describe('warning sign flags', () => {
  it('finds nothing in ordinary data', () => {
    const cycles: CycleRecord[] = [{ id: 'a', startDate: '2026-12-01', endDate: '2026-12-05' }];
    expect(findWarningFlags(cycles, [entry('2026-12-02', 4), entry('2026-12-03', 4)], '2026-12-17')).toEqual([]);
  });

  it('flags a period longer than 7 days', () => {
    const cycles: CycleRecord[] = [{ id: 'a', startDate: '2026-12-01', endDate: '2026-12-08' }];
    expect(findWarningFlags(cycles, [], '2026-12-17')).toEqual(['longPeriod']);
    const seven: CycleRecord[] = [{ id: 'a', startDate: '2026-12-01', endDate: '2026-12-07' }];
    expect(findWarningFlags(seven, [], '2026-12-17')).toEqual([]);
  });

  it('flags 3 heavy flow days in the last 30 days', () => {
    const entries = [entry('2026-11-18', 4), entry('2026-12-01', 4), entry('2026-12-02', 4)];
    expect(findWarningFlags([], entries, '2026-12-17')).toEqual(['heavyFlow']);
    const old = [entry('2026-11-17', 4), entry('2026-11-18', 4), entry('2026-12-01', 4)];
    expect(findWarningFlags([], old, '2026-12-17')).toEqual([]);
  });

  it('ignores open periods', () => {
    const cycles: CycleRecord[] = [{ id: 'a', startDate: '2026-12-01', endDate: null }];
    expect(findWarningFlags(cycles, [], '2026-12-17')).toEqual([]);
  });
});
