import { sortCycles, type CycleRecord } from './cycles';
import { addDays, daysBetween, fromISODate, toISODate } from './dates';

export const MIN_VALID_CYCLE = 10;
export const MAX_VALID_CYCLE = 90;
export const IRREGULAR_SPREAD_DAYS = 8;
export const DEFAULT_PERIOD_LENGTH = 5;
export const MIN_PERIODS_FOR_PREDICTION = 2;
const MAX_RECENT_CYCLES = 6;

export type CycleStats = {
  cycleLengths: number[];
  avgCycle: number | null;
  shortestCycle: number | null;
  longestCycle: number | null;
  irregular: boolean;
  typicalPeriodLength: number;
  periodLengths: number[];
};

export type LearningPrediction = {
  status: 'learning';
  periodsLogged: number;
  periodsNeeded: number;
};

export type ReadyPrediction = {
  status: 'ready';
  nextStartLow: string;
  nextStartHigh: string;
  medianCycleLength: number;
  shortestCycle: number;
  longestCycle: number;
  irregular: boolean;
  typicalPeriodLength: number;
  cyclesUsed: number;
};

export type Prediction = LearningPrediction | ReadyPrediction;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function pastCycles(cycles: CycleRecord[], todayISO: string): CycleRecord[] {
  return sortCycles(cycles).filter((cycle) => cycle.startDate <= todayISO);
}

export function summarizeCycles(cycles: CycleRecord[], todayISO: string): CycleStats {
  const sorted = pastCycles(cycles, todayISO);
  const rawLengths: number[] = [];
  for (let i = 1; i < sorted.length; i += 1) {
    rawLengths.push(daysBetween(sorted[i - 1].startDate, sorted[i].startDate));
  }
  const cycleLengths = rawLengths
    .filter((length) => length >= MIN_VALID_CYCLE && length <= MAX_VALID_CYCLE)
    .slice(-MAX_RECENT_CYCLES);

  const periodLengths = sorted
    .filter((cycle) => cycle.endDate !== null)
    .map((cycle) => Math.min(10, Math.max(1, daysBetween(cycle.startDate, cycle.endDate as string) + 1)))
    .slice(-MAX_RECENT_CYCLES);

  const shortestCycle = cycleLengths.length ? Math.min(...cycleLengths) : null;
  const longestCycle = cycleLengths.length ? Math.max(...cycleLengths) : null;
  const avgCycle = cycleLengths.length
    ? Math.round((cycleLengths.reduce((sum, value) => sum + value, 0) / cycleLengths.length) * 10) / 10
    : null;

  return {
    cycleLengths,
    avgCycle,
    shortestCycle,
    longestCycle,
    irregular:
      shortestCycle !== null && longestCycle !== null
        ? longestCycle - shortestCycle > IRREGULAR_SPREAD_DAYS
        : false,
    typicalPeriodLength: periodLengths.length ? Math.round(median(periodLengths)) : DEFAULT_PERIOD_LENGTH,
    periodLengths,
  };
}

export function predictNextPeriod(cycles: CycleRecord[], todayISO: string): Prediction {
  const sorted = pastCycles(cycles, todayISO);
  if (sorted.length < MIN_PERIODS_FOR_PREDICTION) {
    return { status: 'learning', periodsLogged: sorted.length, periodsNeeded: MIN_PERIODS_FOR_PREDICTION };
  }

  const stats = summarizeCycles(cycles, todayISO);
  if (stats.cycleLengths.length === 0 || stats.shortestCycle === null || stats.longestCycle === null) {
    return { status: 'learning', periodsLogged: sorted.length, periodsNeeded: MIN_PERIODS_FOR_PREDICTION };
  }

  const medianCycle = median(stats.cycleLengths);
  const pad = stats.irregular ? 3 : 1;
  const lastStart = sorted[sorted.length - 1].startDate;

  let low = addDays(fromISODate(lastStart), Math.round(stats.shortestCycle - pad));
  let high = addDays(fromISODate(lastStart), Math.round(stats.longestCycle + pad));

  const span = daysBetween(toISODate(low), toISODate(high));
  if (span < 2) high = addDays(high, 2 - span);

  const step = Math.max(1, Math.round(medianCycle));
  if (toISODate(high) < todayISO) {
    const steps = Math.ceil(daysBetween(toISODate(high), todayISO) / step);
    low = addDays(low, steps * step);
    high = addDays(high, steps * step);
  }

  return {
    status: 'ready',
    nextStartLow: toISODate(low),
    nextStartHigh: toISODate(high),
    medianCycleLength: Math.round(medianCycle * 10) / 10,
    shortestCycle: stats.shortestCycle,
    longestCycle: stats.longestCycle,
    irregular: stats.irregular,
    typicalPeriodLength: stats.typicalPeriodLength,
    cyclesUsed: stats.cycleLengths.length,
  };
}
