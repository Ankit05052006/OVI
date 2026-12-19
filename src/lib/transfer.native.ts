// File share helpers for iOS and Android: system share sheet.

import { Share } from 'react-native';

export async function saveTextFile(_filename: string, text: string): Promise<void> {
  await Share.share({ title: 'Ovisphere', message: text });
}

export async function shareOrCopyText(text: string): Promise<boolean> {
  try {
    await Share.share({ title: 'Ovisphere', message: text });
    return true;
  } catch {
    return false;
  }
}

export function canPickFile(): boolean {
  return false;
}

export async function pickBackupFile(): Promise<string | null> {
  return null;
}
