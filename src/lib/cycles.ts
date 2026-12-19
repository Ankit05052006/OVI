import { addDays, daysBetween, eachDay, fromISODate, toISODate } from './dates';

export type CycleRecord = {
  id: string;
  startDate: string;
  endDate: string | null;
};

export type DayEntry = {
  date: string;
  flow: number;
  cramps: number;
  mood: number;
  energy: number;
  sleep: number;
  note: string;
  updatedAt: string;
};

export const ENTRY_LIMITS = {
  flow: 4,
  cramps: 3,
  mood: 4,
  energy: 3,
  sleep: 3,
  noteMax: 500,
} as const;

export const MAX_OPEN_PERIOD_DAYS = 10;

export function sortCycles(cycles: CycleRecord[]): CycleRecord[] {
  return [...cycles].sort((a, b) => (a.startDate < b.startDate ? -1 : a.startDate > b.startDate ? 1 : 0));
}

/** End date used for display and maths. An open period stops at today or after 10 days. */
export function effectiveEndDate(cycle: CycleRecord, todayISO: string): string {
  if (cycle.endDate) return cycle.endDate;
  const cap = toISODate(addDays(fromISODate(cycle.startDate), MAX_OPEN_PERIOD_DAYS - 1));
  if (todayISO < cap) return todayISO > cycle.startDate ? todayISO : cycle.startDate;
  return cap;
}

export function cycleContainsDate(cycle: CycleRecord, dateISO: string, todayISO: string): boolean {
  return cycle.startDate <= dateISO && dateISO <= effectiveEndDate(cycle, todayISO);
}

export function findCycleForDate(cycles: CycleRecord[], dateISO: string, todayISO: string): CycleRecord | null {
  let found: CycleRecord | null = null;
  for (const cycle of sortCycles(cycles)) {
    if (cycleContainsDate(cycle, dateISO, todayISO)) found = cycle;
  }
  return found;
}

export function isDateInOpenCycle(cycle: CycleRecord, dateISO: string, todayISO: string): boolean {
  if (cycle.endDate !== null) return false;
  const lastVisible = todayISO > cycle.startDate ? todayISO : cycle.startDate;
  return dateISO >= cycle.startDate && dateISO <= lastVisible;
}

export function visiblePeriodDates(cycles: CycleRecord[], todayISO: string): Set<string> {
  const dates = new Set<string>();
  for (const cycle of sortCycles(cycles)) {
    const end = effectiveEndDate(cycle, todayISO);
    if (end < cycle.startDate) continue;
    for (const day of eachDay(cycle.startDate, end)) dates.add(day);
  }
  return dates;
}

/**
 * Marks a period start on dateISO.
 * Does nothing when the day is already in a period.
 * Closes an older open period on the day before (at most 10 days long).
 * Drops an open period that starts after dateISO, so periods never overlap.
 */
export function startPeriod(cycles: CycleRecord[], dateISO: string): CycleRecord[] {
  const sorted = sortCycles(cycles);
  const alreadyInside = sorted.some((cycle) => {
    const cap = toISODate(addDays(fromISODate(cycle.startDate), MAX_OPEN_PERIOD_DAYS - 1));
    const end = cycle.endDate ?? cap;
    return cycle.startDate <= dateISO && dateISO <= end;
  });
  if (alreadyInside) return sorted;

  const kept: CycleRecord[] = [];
  for (const cycle of sorted) {
    if (cycle.endDate !== null) {
      kept.push(cycle);
      continue;
    }
    // An open period that starts after the new start is replaced by it.
    if (cycle.startDate > dateISO) continue;
    const dayBefore = toISODate(addDays(fromISODate(dateISO), -1));
    const cap = toISODate(addDays(fromISODate(cycle.startDate), MAX_OPEN_PERIOD_DAYS - 1));
    kept.push({ ...cycle, endDate: dayBefore > cap ? cap : dayBefore });
  }

  return sortCycles([...kept, { id: `cycle-${dateISO}`, startDate: dateISO, endDate: null }]);
}

/** Ends the open period on dateISO. Closed periods do not change. */
export function endPeriod(cycles: CycleRecord[], dateISO: string): CycleRecord[] {
  return cycles.map((cycle) => {
    if (cycle.endDate !== null || cycle.startDate > dateISO) return cycle;
    return { ...cycle, endDate: dateISO };
  });
}

export function removeCycle(cycles: CycleRecord[], cycleId: string): CycleRecord[] {
  return cycles.filter((cycle) => cycle.id !== cycleId);
}

export function periodLengthDays(cycle: CycleRecord, todayISO: string): number {
  const end = effectiveEndDate(cycle, todayISO);
  return Math.max(1, daysBetween(cycle.startDate, end) + 1);
}
