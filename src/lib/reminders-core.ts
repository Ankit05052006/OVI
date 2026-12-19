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
  time: string;
  periodDateISO: string | null;
};

export type ReminderContent = {
  dailyTitle: string;
  dailyBody: string;
  periodTitle: string;
  periodBody: string;
};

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

export function buildReminderPlan(input: {
  remindersEnabled: boolean;
  reminderTime: string;
  periodReminderEnabled: boolean;
  prediction: Prediction;
  todayISO: string;
}): ReminderPlan {
  let periodDateISO: string | null = null;
  if (input.periodReminderEnabled && input.prediction.status === 'ready') {
    const headsUp = toISODate(addDays(fromISODate(input.prediction.nextStartLow), -PERIOD_HEADS_UP_DAYS));
    if (headsUp >= input.todayISO) periodDateISO = headsUp;
  }
  return {
    dailyEnabled: input.remindersEnabled,
    time: isReminderTime(input.reminderTime) ? input.reminderTime : DEFAULT_REMINDER_TIME,
    periodDateISO,
  };
}
