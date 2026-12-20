import * as Notifications from 'expo-notifications';

import { requestsSyncScreen } from './sync-link-core';

// Opens the Sync screen when the user taps the "backup updated" push.
export function listenForSyncNotification(onSync: () => void): () => void {
  const handle = (response: Notifications.NotificationResponse | null) => {
    if (!response) return;
    if (requestsSyncScreen(response.notification.request.content.data)) onSync();
    Notifications.clearLastNotificationResponse();
  };

  try {
    handle(Notifications.getLastNotificationResponse());
  } catch {
    // The response API is not available in every runtime (for example some Expo Go builds).
  }

  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}
