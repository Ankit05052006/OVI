import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  MAX_READINGS,
  addReading,
  clearHealthImport,
  createEmptyHealthImport,
  formatDuration,
  isValidDateISO,
  isValidReadingValue,
  mergeImportedReadings,
  parseReadingInput,
  sanitizeHealthImport,
  sevenDaysBefore,
  summarizeHealth,
} from '../src/features/health-import/health-import';

describe('M9 health import logic', () => {
  it('adds a manual reading once and skips the same reading again', () => {
    let state = createEmptyHealthImport();
    const first = addReading(state, { metric: 'steps', dateISO: '2026-12-22', value: 5000, source: 'manual' });
    expect(first.added).toBe(true);
    expect(first.reading?.id).toBe('steps-2026-12-22-5000-manual');
    state = first.state;
    const again = addReading(state, { metric: 'steps', dateISO: '2026-12-22', value: 5000, source: 'manual' });
    expect(again.added).toBe(false);
    expect(again.state).toBe(state);
    expect(again.state.readings).toHaveLength(1);
    // A device reading with the same value is a different source and is kept.
    const device = addReading(state, { metric: 'steps', dateISO: '2026-12-22', value: 5000, source: 'device' });
    expect(device.added).toBe(true);
    expect(device.state.readings).toHaveLength(2);
  });

  it('rejects bad values, dates and metrics', () => {
    const state = createEmptyHealthImport();
    expect(addReading(state, { metric: 'steps', dateISO: '2026-12-22', value: 0, source: 'manual' }).reading).toBeNull();
    expect(addReading(state, { metric: 'steps', dateISO: '2026-12-22', value: 250000, source: 'manual' }).reading).toBeNull();
    expect(addReading(state, { metric: 'heartRate', dateISO: '2026-12-22', value: 300, source: 'manual' }).reading).toBeNull();
    expect(addReading(state, { metric: 'sleep', dateISO: '2026-12-22', value: 2000, source: 'manual' }).reading).toBeNull();
    expect(addReading(state, { metric: 'steps', dateISO: '22-12-2026', value: 100, source: 'manual' }).reading).toBeNull();
    expect(addReading(state, { metric: 'steps', dateISO: '2026-02-30', value: 100, source: 'manual' }).reading).toBeNull();
    expect(isValidReadingValue('heartRate', 19)).toBe(false);
    expect(isValidReadingValue('heartRate', 20)).toBe(true);
    expect(isValidDateISO('2026-12-22')).toBe(true);
    expect(isValidDateISO('2026-13-01')).toBe(false);
  });

  it('parses manual input as a whole number inside the metric range', () => {
    expect(parseReadingInput('steps', ' 5000 ')).toEqual({ ok: true, value: 5000 });
    expect(parseReadingInput('heartRate', '999')).toEqual({ ok: false, min: 20, max: 260 });
    expect(parseReadingInput('sleep', '7.5')).toEqual({ ok: false, min: 1, max: 1440 });
    expect(parseReadingInput('steps', '')).toEqual({ ok: false, min: 1, max: 200000 });
  });

  it('merges device readings and skips duplicates', () => {
    const start = createEmptyHealthImport();
    const incoming = [
      { metric: 'steps' as const, dateISO: '2026-12-21', value: 4200 },
      { metric: 'steps' as const, dateISO: '2026-12-21', value: 4200 },
      { metric: 'sleep' as const, dateISO: '2026-12-21', value: 450 },
      { metric: 'heartRate' as const, dateISO: '2026-12-21', value: 9999 },
    ];
    const merged = mergeImportedReadings(start, incoming, '2026-12-22');
    expect(merged.added).toBe(2);
    expect(merged.skipped).toBe(2);
    expect(merged.state.readings).toHaveLength(2);
    expect(merged.state.lastImportISO).toBe('2026-12-22');
    const again = mergeImportedReadings(merged.state, incoming, '2026-12-22');
    expect(again.added).toBe(0);
    expect(again.state.readings).toHaveLength(2);
  });

  it('summarizes steps, average sleep, latest heart rate and exercise', () => {
    let state = createEmptyHealthImport();
    state = addReading(state, { metric: 'steps', dateISO: '2026-12-21', value: 4000, source: 'manual' }).state;
    state = addReading(state, { metric: 'steps', dateISO: '2026-12-22', value: 6000, source: 'manual' }).state;
    state = addReading(state, { metric: 'sleep', dateISO: '2026-12-21', value: 420, source: 'device' }).state;
    state = addReading(state, { metric: 'sleep', dateISO: '2026-12-22', value: 480, source: 'device' }).state;
    state = addReading(state, { metric: 'heartRate', dateISO: '2026-12-20', value: 70, source: 'device' }).state;
    state = addReading(state, { metric: 'heartRate', dateISO: '2026-12-22', value: 74, source: 'device' }).state;
    state = addReading(state, { metric: 'exercise', dateISO: '2026-12-22', value: 30, source: 'manual' }).state;
    const summary = summarizeHealth(state);
    expect(summary.readingCount).toBe(7);
    expect(summary.stepsTotal).toBe(10000);
    expect(summary.sleepAvgMinutes).toBe(450);
    expect(summary.latestHeartRate).toBe(74);
    expect(summary.exerciseTotal).toBe(30);
    expect(summarizeHealth(createEmptyHealthImport())).toEqual({
      readingCount: 0,
      stepsTotal: 0,
      sleepAvgMinutes: null,
      latestHeartRate: null,
      exerciseTotal: 0,
    });
    expect(formatDuration(450)).toBe('7h 30m');
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(60)).toBe('1h 0m');
  });

  it('cleans bad stored data and clears all readings', () => {
    expect(sanitizeHealthImport(null)).toEqual(createEmptyHealthImport());
    const cleaned = sanitizeHealthImport({
      version: 1,
      lastImportISO: 'bad',
      readings: [
        { metric: 'steps', dateISO: '2026-12-22', value: 5000, source: 'manual' },
        { metric: 'steps', dateISO: '2026-12-22', value: 5000, source: 'manual' },
        { metric: 'steps', dateISO: '2026-12-22', value: -2, source: 'manual' },
        { metric: 'teleport', dateISO: '2026-12-22', value: 2, source: 'manual' },
        { metric: 'sleep', dateISO: '2026-12-22', value: 300, source: 'satellite' },
        null,
      ],
    });
    expect(cleaned.readings).toHaveLength(1);
    expect(cleaned.lastImportISO).toBeNull();
    expect(clearHealthImport()).toEqual(createEmptyHealthImport());
    expect(MAX_READINGS).toBe(2000);
  });

  it('keeps at most MAX_READINGS readings', () => {
    let state = createEmptyHealthImport();
    for (let i = 1; i <= MAX_READINGS + 5; i += 1) {
      state = addReading(state, {
        metric: 'steps',
        dateISO: '2026-12-22',
        value: i,
        source: 'manual',
      }).state;
    }
    expect(state.readings).toHaveLength(MAX_READINGS);
    expect(state.readings[0].value).toBe(6);
  });

  it('computes the start of the 7-day device import window', () => {
    expect(sevenDaysBefore('2026-12-22')).toBe('2026-12-16');
    expect(sevenDaysBefore('2026-03-01')).toBe('2026-02-23');
    expect(sevenDaysBefore('not-a-date')).toBe('not-a-date');
  });
});

describe('native OvisphereHealth bridge wiring', () => {
  const root = join(__dirname, '..');
  const read = (path: string) => readFileSync(join(root, path), 'utf8');

  it('registers the local Expo module for Android and Apple', () => {
    const config = JSON.parse(read('modules/ovisphere-health/expo-module.config.json'));
    expect(config.platforms).toEqual(['android', 'ios']);
    expect(config.android.modules).toEqual(['app.ovisphere.health.OvisphereHealthModule']);
    expect(config.apple.modules).toEqual(['OvisphereHealthModule']);
    expect(read('modules/ovisphere-health/index.ts')).toContain("requireOptionalNativeModule<OvisphereHealthNativeModule>('OvisphereHealth')");
    expect(JSON.parse(read('app.json')).expo.plugins).toContain('./plugins/with-ovisphere-health');
  });

  it('uses read-only Health Connect and HealthKit permissions only', () => {
    const manifest = read('modules/ovisphere-health/android/src/main/AndroidManifest.xml');
    expect(manifest).toContain('android.permission.health.READ_STEPS');
    expect(manifest).toContain('android.permission.health.READ_SLEEP');
    expect(manifest).toContain('android.permission.health.READ_HEART_RATE');
    expect(manifest).toContain('android.permission.health.READ_EXERCISE');
    expect(manifest).not.toMatch(/WRITE_(STEPS|SLEEP|HEART_RATE|EXERCISE)/);
    const reader = read('modules/ovisphere-health/android/src/main/java/app/ovisphere/health/HealthConnectReader.kt');
    expect(reader).toContain('HealthPermission.getReadPermission');
    expect(reader).not.toContain('getWritePermission');
    const swift = read('modules/ovisphere-health/ios/OvisphereHealthModule.swift');
    expect(swift).toContain('requestAuthorization(toShare: [], read: self.readTypes)');
    const plugin = read('plugins/with-ovisphere-health.js');
    expect(plugin).toContain('com.apple.developer.healthkit');
    expect(plugin).toContain('NSHealthShareUsageDescription');
    expect(plugin).toContain('android.minSdkVersion');
    expect(plugin).not.toContain('NSHealthUpdateUsageDescription = \'');
    expect(plugin).not.toContain('WRITE_STEPS');
  });

  it('connects the health adapter to the local native module', () => {
    const adapter = read('src/features/health-import/health-adapter.ts');
    expect(adapter).toContain("from '../../../modules/ovisphere-health'");
    expect(adapter).toContain('mod.requestPermissions()');
    expect(adapter).toContain('mod.readReadings(sinceISO)');
    expect(adapter).not.toContain('NativeModules');
  });
});

describe('health text metadata coverage', () => {
  const root = join(__dirname, '..');
  const en = JSON.parse(readFileSync(join(root, 'src/i18n/locales/en.json'), 'utf8')) as Record<string, string>;
  const meta = JSON.parse(readFileSync(join(root, 'content/health-text.json'), 'utf8')) as {
    strings: Record<string, { surface: string; en: { needs_review: boolean; reviewed_by: string | null; reviewed_on: string | null } }>;
  };

  it('gives every care.* and healthImport.* string draft review metadata', () => {
    const keys = Object.keys(en).filter((key) => key.startsWith('care.') || key.startsWith('healthImport.'));
    expect(keys.length).toBeGreaterThan(30);
    for (const key of keys) {
      const entry = meta.strings[key];
      expect(entry, key).toBeDefined();
      expect(entry.surface).toBe(key.split('.')[0]);
      expect(entry.en.needs_review).toBe(true);
      expect(entry.en.reviewed_by).toBeNull();
      expect(entry.en.reviewed_on).toBeNull();
    }
    expect(meta.strings['care.severeNote'].surface).toBe('care');
    expect(meta.strings['healthImport.notMedical'].surface).toBe('healthImport');
  });
});
