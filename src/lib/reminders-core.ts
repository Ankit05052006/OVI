import { addDays, fromISODate, toISODate } from './dates';
import type { Prediction } from './prediction';

export const DEFAULT_REMINDER_TIME = '09:00';
export const MAX_DAILY_NOTIFICATIONS = 3;

/** Keep at most 3 gentle notifications a day at user-chosen times. */
export function clampDailyTimes(times: ReadonlyArray<string>): string[] {
  const unique = [...new Set(times.filter((time) => isReminderTime(time)))].sort();
  return unique.slice(0, MAX_DAILY_NOTIFICATIONS);
}
export const REMINDER_TIMES = ['08:00', '09:00', '12:00', '18:00', '20:00', '21:00'] as const;
export const PERIOD_HEADS_UP_DAYS = 2;

export type ReminderPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export type ReminderPlan = {
  dailyEnabled: boolean;
  /** First chosen time. Kept for older callers. */
  time: string;
  /** Up to 3 chosen times, sorted. */
  times: string[];
  periodDateISO: string | null;
};

export type ReminderContent = {
  dailyTitle: string;
  dailyBody: string;
  periodTitle: string;
  periodBody: string;
};

export type PlannedNotification = { kind: 'daily' | 'period'; time: string };

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isReminderTime(value: unknown): value is string {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

export function parseReminderTime(time: string): { hours: number; minutes: number } {
  const [hours, minutes] = time.split(':').map(Number);
  return { hours, minutes };
}

/** Next clock time for `time`, starting from `now`. */
export function nextReminderAt(now: Date, time: string): Date {
  const { hours, minutes } = parseReminderTime(time);
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  return next;
}

/**
 * Daily reminder times actually scheduled. While a period heads-up is planned,
 * the last daily slot is held for it, so no day can go over 3 notifications.
 */
export function scheduledDailyTimes(plan: Pick<ReminderPlan, 'times' | 'periodDateISO'>): string[] {
  if (!plan.periodDateISO) return plan.times;
  return plan.times.slice(0, Math.max(0, MAX_DAILY_NOTIFICATIONS - 1));
}

/** All notifications planned for one date. Never more than 3. */
export function notificationsOn(plan: ReminderPlan, dateISO: string): PlannedNotification[] {
  if (!plan.dailyEnabled) return [];
  const out: PlannedNotification[] = [];
  const headUp = plan.periodDateISO === dateISO;
  const dailyTimes = headUp ? plan.times.slice(0, Math.max(0, MAX_DAILY_NOTIFICATIONS - 1)) : plan.times;
  for (const time of dailyTimes) out.push({ kind: 'daily', time });
  if (headUp) out.push({ kind: 'period', time: plan.times[0] });
  return out.slice(0, MAX_DAILY_NOTIFICATIONS);
}

export function buildReminderPlan(input: {
  remindersEnabled: boolean;
  reminderTime: string;
  reminderTimes?: ReadonlyArray<string>;
  periodReminderEnabled: boolean;
  prediction: Prediction;
  todayISO: string;
}): ReminderPlan {
  let periodDateISO: string | null = null;
  if (input.periodReminderEnabled && input.prediction.status === 'ready') {
    const headsUp = toISODate(addDays(fromISODate(input.prediction.nextStartLow), -PERIOD_HEADS_UP_DAYS));
    if (headsUp >= input.todayISO) periodDateISO = headsUp;
  }
  const rawTimes = input.reminderTimes && input.reminderTimes.length > 0 ? input.reminderTimes : [input.reminderTime];
  const clamped = clampDailyTimes(rawTimes);
  const times = clamped.length > 0 ? clamped : [DEFAULT_REMINDER_TIME];
  return {
    dailyEnabled: input.remindersEnabled,
    time: times[0],
    times,
    periodDateISO,
  };
}
