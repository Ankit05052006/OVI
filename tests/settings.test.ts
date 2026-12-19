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
      onboarded: false,
      lastPeriod: null,
      lifeStage: [],
      pinHash: null,
      pinSalt: null,
      remindersEnabled: false,
      reminderTime: '09:00',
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
    expect(sanitizeSettings({ lifeStage: 'girl' }).lifeStage).toEqual([]);
    expect(sanitizeSettings({}).lifeStage).toEqual([]);
  });

  it('keeps a complete PIN pair', () => {
    const cleaned = sanitizeSettings({ pinHash: 'hash', pinSalt: 'salt' });
    expect(cleaned.pinHash).toBe('hash');
    expect(cleaned.pinSalt).toBe('salt');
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
      periodReminderEnabled: true,
    });
  });

  it('turns the last-period choice into an ISO date', () => {
    const now = new Date(2026, 11, 17);
    expect(lastPeriodFromChoice('today', now)).toBe('2026-12-17');
    expect(lastPeriodFromChoice('yesterday', now)).toBe('2026-12-16');
    expect(lastPeriodFromChoice('skip', now)).toBeNull();
  });
});
