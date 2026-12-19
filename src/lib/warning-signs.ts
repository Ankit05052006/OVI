import type { CycleRecord, DayEntry } from './cycles';
import { addDays, daysBetween, fromISODate, toISODate } from './dates';

export type WarningFlag = 'longPeriod' | 'heavyFlow';

const LONG_PERIOD_DAYS = 7;
const HEAVY_FLOW_FLAG_DAYS = 3;
const HEAVY_FLOW_WINDOW_DAYS = 30;

/** Gentle flags from logged data. They never diagnose; they suggest talking to a doctor. */
export function findWarningFlags(
  cycles: CycleRecord[],
  entries: DayEntry[],
  todayISO: string,
): WarningFlag[] {
  const flags: WarningFlag[] = [];

  const longPeriod = cycles.some(
    (cycle) => cycle.endDate !== null && daysBetween(cycle.startDate, cycle.endDate) + 1 > LONG_PERIOD_DAYS,
  );
  if (longPeriod) flags.push('longPeriod');

  const since = toISODate(addDays(fromISODate(todayISO), -(HEAVY_FLOW_WINDOW_DAYS - 1)));
  const heavyDays = entries.filter((entry) => entry.flow === 4 && entry.date >= since && entry.date <= todayISO).length;
  if (heavyDays >= HEAVY_FLOW_FLAG_DAYS) flags.push('heavyFlow');

  return flags;
}
