// Web does not receive FCM notifications, so there is nothing to listen for.
export function listenForSyncNotification(_onSync: () => void): () => void {
  return () => {};
}
