// Android returns the Firebase Cloud Messaging device token.
// iOS needs extra Firebase files, so alerts are Android-only for now.

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import i18n from '@/i18n';

export async function getPushToken(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    // Android 13+ shows the permission prompt only after a channel exists.
    await Notifications.setNotificationChannelAsync('default', {
      name: i18n.t('sync.pushTitle'),
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    const current = await Notifications.getPermissionsAsync();
    if (current.status !== 'granted') {
      const asked = await Notifications.requestPermissionsAsync();
      if (asked.status !== 'granted') return null;
    }
    const token = await Notifications.getDevicePushTokenAsync();
    return typeof token.data === 'string' ? token.data : null;
  } catch {
    return null;
  }
}
