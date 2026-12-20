import { describe, expect, it } from 'vitest';

import type { CycleRecord } from '../src/lib/cycles';
import { predictNextPeriod, summarizeCycles } from '../src/lib/prediction';

function cycle(startDate: string, endDate: string | null = null): CycleRecord {
  return { id: `cycle-${startDate}`, startDate, endDate };
}

describe('cycle prediction', () => {
  it('stays in learning mode with fewer than two periods', () => {
    expect(predictNextPeriod([], '2026-12-17')).toEqual({ status: 'learning', periodsLogged: 0, periodsNeeded: 2 });
    const one = predictNextPeriod([cycle('2026-12-01', '2026-12-05')], '2026-12-17');
    expect(one.status).toBe('learning');
    if (one.status === 'learning') expect(one.periodsLogged).toBe(1);
  });

  it('predicts a range from two regular periods', () => {
    const cycles = [cycle('2026-01-01', '2026-01-05'), cycle('2026-01-29', '2026-02-02')];
    const result = predictNextPeriod(cycles, '2026-02-05');
    expect(result.status).toBe('ready');
    if (result.status !== 'ready') return;
    expect(result.medianCycleLength).toBe(28);
    expect(result.typicalPeriodLength).toBe(5);
    expect(result.irregular).toBe(false);
    expect(result.nextStartLow).toBe('2026-02-25');
    expect(result.nextStartHigh).toBe('2026-02-27');
  });

  it('uses the median of up to six recent cycle lengths', () => {
    const starts = ['2026-01-01', '2026-01-29', '2026-02-26', '2026-03-27', '2026-04-25', '2026-05-24', '2026-06-22'];
    const cycles = starts.map((start) => cycle(start, null));
    const stats = summarizeCycles(cycles, '2026-07-01');
    expect(stats.cycleLengths).toEqual([28, 28, 29, 29, 29, 29]);
    expect(stats.avgCycle).toBe(28.7);
    expect(stats.irregular).toBe(false);
    const result = predictNextPeriod(cycles, '2026-07-01');
    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.medianCycleLength).toBe(29);
      expect(result.nextStartLow).toBe('2026-07-19');
      expect(result.nextStartHigh).toBe('2026-07-22');
    }
  });

  it('flags irregular cycles and widens the range', () => {
    const cycles = [cycle('2026-09-01'), cycle('2026-09-23'), cycle('2026-10-27')];
    const stats = summarizeCycles(cycles, '2026-11-01');
    expect(stats.cycleLengths).toEqual([22, 34]);
    expect(stats.irregular).toBe(true);
    const result = predictNextPeriod(cycles, '2026-11-01');
    expect(result.status).toBe('ready');
    if (result.status !== 'ready') return;
    expect(result.irregular).toBe(true);
    expect(result.nextStartLow).toBe('2026-11-15');
    expect(result.nextStartHigh).toBe('2026-12-03');
  });

  it('moves a past estimate forward to the future', () => {
    const cycles = [cycle('2025-10-04'), cycle('2025-11-01')];
    const result = predictNextPeriod(cycles, '2026-02-01');
    expect(result.status).toBe('ready');
    if (result.status !== 'ready') return;
    expect(result.nextStartLow >= '2026-02-01').toBe(true);
    expect(result.nextStartHigh > result.nextStartLow).toBe(true);
  });

  it('moves a very old estimate forward to the future', () => {
    const cycles = [cycle('2020-01-01'), cycle('2020-01-29')];
    const result = predictNextPeriod(cycles, '2026-12-17');
    expect(result.status).toBe('ready');
    if (result.status !== 'ready') return;
    expect(result.nextStartLow >= '2026-12-17').toBe(true);
    expect(result.nextStartLow < '2027-01-14').toBe(true);
  });

  it('ignores future starts and impossible gaps', () => {
    const cycles = [cycle('2026-01-01'), cycle('2026-01-03'), cycle('2026-02-01'), cycle('2026-12-30')];
    const stats = summarizeCycles(cycles, '2026-12-17');
    expect(stats.cycleLengths).toEqual([29]);
    expect(stats.irregular).toBe(false);
  });

  it('drops very short and very long cycles, but keeps valid 10 and 90 day cycles', () => {
    const short = [cycle('2026-01-01'), cycle('2026-01-06'), cycle('2026-01-16')];
    // 5 days is impossible; 10 days is the shortest valid cycle.
    expect(summarizeCycles(short, '2026-02-01').cycleLengths).toEqual([10]);

    const long = [cycle('2026-01-01'), cycle('2026-05-01')];
    // 120 days is longer than a valid cycle.
    expect(summarizeCycles(long, '2026-06-01').cycleLengths).toEqual([]);
    expect(predictNextPeriod(long, '2026-06-01').status).toBe('learning');

    const boundary = [cycle('2026-01-01'), cycle('2026-04-01')];
    const result = predictNextPeriod(boundary, '2026-04-02');
    expect(result.status).toBe('ready');
    if (result.status === 'ready') {
      expect(result.medianCycleLength).toBe(90);
      expect(result.irregular).toBe(false);
    }
  });
});
