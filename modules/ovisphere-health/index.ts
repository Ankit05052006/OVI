// Local Expo module: read-only health bridge (Android Health Connect, iOS HealthKit).
// The native code lives in ./android and ./ios. The config plugin
// plugins/with-ovisphere-health.js adds permissions, minSdk 26 and HealthKit keys.
import { requireOptionalNativeModule } from 'expo-modules-core';

export type NativeHealthReading = {
  metric: string;
  dateISO: string;
  value: number;
};

export type OvisphereHealthNativeModule = {
  isAvailable(): Promise<boolean>;
  requestPermissions(): Promise<boolean>;
  readReadings(sinceISO: string): Promise<NativeHealthReading[]>;
};

/** Returns the linked native bridge, or null on web and in builds without it. */
export function getOvisphereHealthNativeModule(): OvisphereHealthNativeModule | null {
  try {
    const nativeModule = requireOptionalNativeModule<OvisphereHealthNativeModule>('OvisphereHealth');
    if (!nativeModule || typeof nativeModule.readReadings !== 'function') return null;
    return nativeModule;
  } catch {
    return null;
  }
}
