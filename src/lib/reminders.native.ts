// Local reminders for iOS and Android: expo-notifications.
// On web Metro picks reminders.ts (browser notifications) instead.

import * as Notifications from 'expo-notifications';

import { fromISODate } from './dates';
import {
  parseReminderTime,
  scheduledDailyTimes,
  type ReminderContent,
  type ReminderPermission,
  type ReminderPlan,
} from './reminders-core';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function getReminderPermission(): Promise<ReminderPermission> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'default';
}

export async function askReminderPermission(): Promise<boolean> {
  if ((await getReminderPermission()) === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function applyReminders(plan: ReminderPlan, content: ReminderContent): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if ((await getReminderPermission()) !== 'granted') return;

  if (plan.dailyEnabled) {
    for (const time of scheduledDailyTimes(plan)) {
      const slot = parseReminderTime(time);
      await Notifications.scheduleNotificationAsync({
        content: { title: content.dailyTitle, body: content.dailyBody },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: slot.hours,
          minute: slot.minutes,
        },
      });
    }
  }

  const { hours, minutes } = parseReminderTime(plan.time);

  if (plan.periodDateISO) {
    const at = fromISODate(plan.periodDateISO);
    at.setHours(hours, minutes, 0, 0);
    if (at.getTime() > Date.now()) {
      await Notifications.scheduleNotificationAsync({
        content: { title: content.periodTitle, body: content.periodBody },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
      });
    }
  }
}
