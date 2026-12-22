import { describe, expect, it } from 'vitest';

import {
  createDefaultSettings,
  lastPeriodFromChoice,
  parseStoredSettings,
  sanitizeSettings,
} from '../src/lib/settings';

describe('settings', () => {
  it('starts from private defaults', () => {
    expect(createDefaultSettings()).toEqual({
      version: 1,
      language: 'en',
      easyMode: false,
      oviQuiet: false,
      lowLiteracy: false,
      disguiseMode: false,
      onboarded: false,
      lastPeriod: null,
      lifeStage: [],
      pinHash: null,
      pinSalt: null,
      pinFailures: 0,
      pinLockedUntil: null,
      decoyPinHash: null,
      decoyPinSalt: null,
      remindersEnabled: false,
      reminderTime: '09:00',
      reminderTimes: ['09:00'],
      periodReminderEnabled: false,
      syncCode: null,
    });
  });

  it('parses stored JSON and falls back on bad data', () => {
    expect(parseStoredSettings(null).onboarded).toBe(false);
    expect(parseStoredSettings('not json').onboarded).toBe(false);
    expect(parseStoredSettings('{"language":"bn","easyMode":true,"onboarded":true}')).toMatchObject({
      language: 'bn',
      easyMode: true,
      onboarded: true,
      lastPeriod: null,
    });
  });

  it('rejects unknown languages, bad dates and half PINs', () => {
    const cleaned = sanitizeSettings({
      language: 'fr',
      lastPeriod: '17-12-2026',
      pinHash: 'abc',
      pinSalt: '',
      easyMode: 'yes',
    });
    expect(cleaned.language).toBe('en');
    expect(cleaned.lastPeriod).toBeNull();
    expect(cleaned.pinHash).toBeNull();
    expect(cleaned.pinSalt).toBeNull();
    expect(cleaned.easyMode).toBe(false);
  });

  it('keeps only known life stages without duplicates', () => {
    expect(sanitizeSettings({ lifeStage: ['woman', 'mother', 'woman', 'unknown', 3] }).lifeStage).toEqual([
      'woman',
      'mother',
    ]);
    expect(sanitizeSettings({ lifeStage: ['village', 'village'] }).lifeStage).toEqual(['village']);
    expect(sanitizeSettings({ lifeStage: 'girl' }).lifeStage).toEqual([]);
    expect(sanitizeSettings({}).lifeStage).toEqual([]);
  });

  it('keeps a complete PIN pair', () => {
    const cleaned = sanitizeSettings({ pinHash: 'hash', pinSalt: 'salt' });
    expect(cleaned.pinHash).toBe('hash');
    expect(cleaned.pinSalt).toBe('salt');
  });

  it('cleans PIN attempt lockout fields and drops them without a PIN', () => {
    expect(sanitizeSettings({ pinFailures: -3, pinLockedUntil: 'soon' })).toMatchObject({
      pinFailures: 0,
      pinLockedUntil: null,
    });
    expect(
      sanitizeSettings({ pinHash: 'h', pinSalt: 's', pinFailures: 7.9, pinLockedUntil: 1234 }),
    ).toMatchObject({ pinFailures: 7, pinLockedUntil: 1234 });
    expect(sanitizeSettings({ pinFailures: 9, pinLockedUntil: 1234, pinHash: 'h' })).toMatchObject({
      pinFailures: 0,
      pinLockedUntil: null,
    });
  });

  it('needs a real PIN before a decoy PIN or disguise mode can stay on', () => {
    const withoutPin = sanitizeSettings({ decoyPinHash: 'd', decoyPinSalt: 's', disguiseMode: true });
    expect(withoutPin.disguiseMode).toBe(false);
    expect(withoutPin.decoyPinHash).toBeNull();
    const withPin = sanitizeSettings({
      pinHash: 'h',
      pinSalt: 's',
      decoyPinHash: 'd',
      decoyPinSalt: 'ds',
      disguiseMode: true,
    });
    expect(withPin.disguiseMode).toBe(true);
    expect(withPin.decoyPinHash).toBe('d');
    const halfDecoy = sanitizeSettings({ pinHash: 'h', pinSalt: 's', decoyPinHash: 'd' });
    expect(halfDecoy.decoyPinHash).toBeNull();
    expect(halfDecoy.disguiseMode).toBe(false);
  });

  it('turns on easy mode for seniors during onboarding', () => {
    expect(sanitizeSettings({ lowLiteracy: true }).lowLiteracy).toBe(true);
  });

  it('cleans the sync recovery code', () => {
    expect(sanitizeSettings({ syncCode: 'abcd efgh jklm npqr' }).syncCode).toBe('ABCD-EFGH-JKLM-NPQR');
    expect(sanitizeSettings({ syncCode: 'not a code' }).syncCode).toBeNull();
    expect(sanitizeSettings({ syncCode: 42 }).syncCode).toBeNull();
  });

  it('cleans reminder settings', () => {
    const cleaned = sanitizeSettings({
      remindersEnabled: 'yes',
      reminderTime: '25:99',
      periodReminderEnabled: 1,
    });
    expect(cleaned.remindersEnabled).toBe(false);
    expect(cleaned.reminderTime).toBe('09:00');
    expect(cleaned.periodReminderEnabled).toBe(false);
    expect(sanitizeSettings({ remindersEnabled: true, reminderTime: '18:30', periodReminderEnabled: true })).toMatchObject({
      remindersEnabled: true,
      reminderTime: '18:30',
      reminderTimes: ['18:30'],
      periodReminderEnabled: true,
    });
  });

  it('keeps at most 3 sorted reminder times', () => {
    const cleaned = sanitizeSettings({
      reminderTimes: ['18:00', '09:00', 'bad', '12:00', '08:00', '18:00'],
    });
    expect(cleaned.reminderTimes).toEqual(['08:00', '09:00', '12:00']);
    expect(cleaned.reminderTime).toBe('08:00');
  });

  it('turns the last-period choice into an ISO date', () => {
    const now = new Date(2026, 11, 17);
    expect(lastPeriodFromChoice('today', now)).toBe('2026-12-17');
    expect(lastPeriodFromChoice('yesterday', now)).toBe('2026-12-16');
    expect(lastPeriodFromChoice('skip', now)).toBeNull();
  });
});
