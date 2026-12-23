// Picks a lab report photo: the web build uses a file input, and Android/iOS
// use the system photo picker from expo-image-picker. When no picker is
// available, picking is not offered and the screen asks for hand entry.
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import {
  base64ByteLength,
  checkLabImageFile,
  isLabMimeType,
  labMimeFromBase64,
  labMimeFromFileName,
  type LabMimeType,
} from './lab-scan';

export type LabPickResult =
  | { ok: true; imageBase64: string; mimeType: LabMimeType }
  | { ok: false; reason: 'cancelled' | 'type' | 'size' | 'read' };

export function canPickLabImage(): boolean {
  if (Platform.OS === 'web') return typeof document !== 'undefined';
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

function pickWebLabImage(): Promise<LabPickResult> {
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

async function pickNativeLabImage(): Promise<LabPickResult> {
  let result: ImagePicker.ImagePickerResult;
  try {
    result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      base64: true,
      quality: 0.8,
    });
  } catch {
    return { ok: false, reason: 'read' };
  }
  if (result.canceled) return { ok: false, reason: 'cancelled' };
  const asset = result.assets?.[0];
  const base64 = asset?.base64?.trim() ?? '';
  if (!base64) return { ok: false, reason: 'read' };
  // The picker may report the original type while the base64 data is JPEG.
  // The bytes decide the type first, then the picker fields.
  const mimeType =
    labMimeFromBase64(base64) ??
    (isLabMimeType(asset?.mimeType) ? asset.mimeType : null) ??
    labMimeFromFileName(asset?.fileName);
  if (!mimeType) return { ok: false, reason: 'type' };
  const check = checkLabImageFile({ type: mimeType, size: base64ByteLength(base64) });
  if (check !== 'ok') return { ok: false, reason: check };
  return { ok: true, imageBase64: base64, mimeType };
}

export async function pickLabImage(): Promise<LabPickResult> {
  if (!canPickLabImage()) return { ok: false, reason: 'read' };
  if (Platform.OS === 'web') return pickWebLabImage();
  return pickNativeLabImage();
}
