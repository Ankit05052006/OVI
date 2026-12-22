// Local reminders for web: browser notifications while the app is open.
// On iOS and Android Metro picks reminders.native.ts (expo-notifications).

import { fromISODate } from './dates';
import {
  nextReminderAt,
  parseReminderTime,
  scheduledDailyTimes,
  type ReminderContent,
  type ReminderPlan,
} from './reminders-core';

const MAX_TIMEOUT = 2_147_000_000;
let timers: ReturnType<typeof setTimeout>[] = [];

function clearTimers() {
  for (const timer of timers) clearTimeout(timer);
  timers = [];
}

export async function askReminderPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  // A browser that already blocked notifications answers 'denied' at once.
  try {
    return (await Notification.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

export async function applyReminders(plan: ReminderPlan, content: ReminderContent): Promise<void> {
  clearTimers();
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

  // Long waits are split into shorter timers, because setTimeout has a maximum delay.
  const scheduleAt = (when: number, fire: () => void) => {
    const delay = when - Date.now();
    if (delay <= 0) return;
    if (delay > MAX_TIMEOUT) {
      timers.push(setTimeout(() => scheduleAt(when, fire), MAX_TIMEOUT));
      return;
    }
    timers.push(setTimeout(fire, Math.max(1000, delay)));
  };

  if (plan.dailyEnabled) {
    for (const time of scheduledDailyTimes(plan)) {
      const scheduleDaily = () => {
        scheduleAt(nextReminderAt(new Date(), time).getTime(), () => {
          new Notification(content.dailyTitle, { body: content.dailyBody });
          scheduleDaily();
        });
      };
      scheduleDaily();
    }
  }

  if (plan.periodDateISO) {
    const at = fromISODate(plan.periodDateISO);
    const { hours, minutes } = parseReminderTime(plan.time);
    at.setHours(hours, minutes, 0, 0);
    scheduleAt(at.getTime(), () => new Notification(content.periodTitle, { body: content.periodBody }));
  }
}
