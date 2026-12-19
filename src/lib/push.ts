// Web does not have a Firebase setup, so cloud sync alerts are not offered there.

export async function getPushToken(): Promise<string | null> {
  return null;
}
