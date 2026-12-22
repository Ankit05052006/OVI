// Device health adapter. It calls the local Expo module `OvisphereHealth`
// (modules/ovisphere-health: Android Health Connect, iOS HealthKit).
// On web, or in a build without the native module, it reports `module-missing`
// and the screen says so; manual entry still works.
import { Platform } from 'react-native';

import { getOvisphereHealthNativeModule } from '../../../modules/ovisphere-health';
import { isHealthMetric, isValidDateISO, isValidReadingValue, sevenDaysBefore } from './health-import';

export type DeviceHealthReason =
  | 'ok'
  | 'web'
  | 'unsupported-platform'
  | 'module-missing'
  | 'permission-denied'
  | 'read-failed';

export type DeviceReading = {
  metric: 'steps' | 'sleep' | 'heartRate' | 'exercise';
  dateISO: string;
  value: number;
};

export type DeviceImportResult =
  | { ok: true; readings: DeviceReading[] }
  | { ok: false; reason: Exclude<DeviceHealthReason, 'ok'> };

function nativeHealth() {
  return getOvisphereHealthNativeModule();
}

export function deviceHealthStatus(): DeviceHealthReason {
  if (Platform.OS === 'web') return 'web';
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return 'unsupported-platform';
  return nativeHealth() ? 'ok' : 'module-missing';
}

/** Reads up to 7 days from the device health module. Data never leaves the phone. */
export async function requestDeviceImport(todayISO: string): Promise<DeviceImportResult> {
  const status = deviceHealthStatus();
  if (status !== 'ok') return { ok: false, reason: status as Exclude<DeviceHealthReason, 'ok'> };
  const mod = nativeHealth();
  if (!mod) return { ok: false, reason: 'module-missing' };
  try {
    const available = await mod.isAvailable();
    if (!available) return { ok: false, reason: 'module-missing' };
    // Read-only permission request (steps, sleep, heart rate, exercise).
    const granted = await mod.requestPermissions();
    if (!granted) return { ok: false, reason: 'permission-denied' };
    const sinceISO = sevenDaysBefore(todayISO);
    const raw = await mod.readReadings(sinceISO);
    const readings: DeviceReading[] = [];
    for (const item of raw ?? []) {
      if (!item || typeof item !== 'object') continue;
      if (!isHealthMetric(item.metric)) continue;
      if (!isValidDateISO(item.dateISO)) continue;
      if (!isValidReadingValue(item.metric, item.value)) continue;
      if (item.dateISO < sinceISO) continue;
      readings.push({ metric: item.metric, dateISO: item.dateISO, value: item.value });
    }
    return { ok: true, readings };
  } catch {
    return { ok: false, reason: 'read-failed' };
  }
}
