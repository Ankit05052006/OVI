// Device health adapter. It looks for a linked native module `OvisphereHealth`
// (Android Health Connect or iOS HealthKit). The module is not shipped in this
// starter. When it is missing, the screen says so and manual entry still works.
// The native contract is described in docs/HEALTH_IMPORT.md.
import { NativeModules, Platform } from 'react-native';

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

type NativeHealthModule = {
  isAvailable?: () => Promise<boolean>;
  requestPermissions?: () => Promise<boolean>;
  readReadings?: (sinceISO: string) => Promise<Array<{ metric: string; dateISO: string; value: number }>>;
};

function nativeHealth(): NativeHealthModule | null {
  const modules = NativeModules as Record<string, unknown>;
  const mod = modules.OvisphereHealth as NativeHealthModule | undefined;
  if (!mod || typeof mod.readReadings !== 'function') return null;
  return mod;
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
  if (!mod || typeof mod.readReadings !== 'function') return { ok: false, reason: 'module-missing' };
  try {
    if (mod.isAvailable) {
      const available = await mod.isAvailable();
      if (!available) return { ok: false, reason: 'module-missing' };
    }
    if (mod.requestPermissions) {
      const granted = await mod.requestPermissions();
      if (!granted) return { ok: false, reason: 'permission-denied' };
    }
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
