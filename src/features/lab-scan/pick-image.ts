// Picks a lab report photo on web. The phone build has no photo picker yet,
// so this reports that picking is not available and the screen asks for hand entry.
import { Platform } from 'react-native';

import { checkLabImageFile, type LabMimeType } from './lab-scan';

export type LabPickResult =
  | { ok: true; imageBase64: string; mimeType: LabMimeType }
  | { ok: false; reason: 'cancelled' | 'type' | 'size' | 'read' };

export function canPickLabImage(): boolean {
  return Platform.OS === 'web' && typeof document !== 'undefined';
}

export async function pickLabImage(): Promise<LabPickResult> {
  if (!canPickLabImage()) return { ok: false, reason: 'read' };
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp';
    input.style.display = 'none';
    input.onchange = () => {
      const file = input.files?.[0];
      input.remove();
      if (!file) {
        resolve({ ok: false, reason: 'cancelled' });
        return;
      }
      const check = checkLabImageFile({ type: file.type, size: file.size });
      if (check !== 'ok') {
        resolve({ ok: false, reason: check });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const comma = text.indexOf(',');
        const base64 = text.startsWith('data:') && comma >= 0 ? text.slice(comma + 1) : '';
        if (!base64) {
          resolve({ ok: false, reason: 'read' });
          return;
        }
        resolve({ ok: true, imageBase64: base64, mimeType: file.type as LabMimeType });
      };
      reader.onerror = () => resolve({ ok: false, reason: 'read' });
      reader.readAsDataURL(file);
    };
    input.oncancel = () => {
      input.remove();
      resolve({ ok: false, reason: 'cancelled' });
    };
    document.body.appendChild(input);
    input.click();
  });
}
