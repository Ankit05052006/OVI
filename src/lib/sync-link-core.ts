// Pure check for the FCM sync notification payload: {"type": "sync"}.
// The payload never contains health data.
export function requestsSyncScreen(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  return (data as Record<string, unknown>).type === 'sync';
}
