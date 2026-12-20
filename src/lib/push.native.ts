// Android returns the Firebase Cloud Messaging device token.
// iOS needs extra Firebase files, so alerts are Android-only for now.

import {
  AndroidImportance,
  getDevicePushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Platform } from 'react-native';

import i18n from '@/i18n';

export async function getPushToken(): Promise<string | null> {
  if (Platform.OS !== 'android') return null;
  try {
    // Android 13+ shows the permission prompt only after a channel exists.
    await setNotificationChannelAsync('default', {
      name: i18n.t('sync.pushTitle'),
      importance: AndroidImportance.DEFAULT,
    });
    const current = await getPermissionsAsync();
    if (current.status !== 'granted') {
      const asked = await requestPermissionsAsync();
      if (asked.status !== 'granted') return null;
    }
    const token = await getDevicePushTokenAsync();
    return typeof token.data === 'string' ? token.data : null;
  } catch {
    return null;
  }
}
