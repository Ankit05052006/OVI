import { isLanguage, type Language } from '@/i18n/languages';
import { addDays, toISODate, type DateChoice } from './dates';
import { DEFAULT_REMINDER_TIME, clampDailyTimes, isReminderTime } from './reminders-core';
import { normalizeRecoveryCode } from './sync-code';

// Life-stage values (user can pick multiple, stored as array of codes)
export type LifeStage = 'girl' | 'woman' | 'homemaker' | 'mother' | 'midlife' | 'senior' | 'village';

const LIFE_STAGES: ReadonlyArray<LifeStage> = [
  'girl',
  'woman',
  'homemaker',
  'mother',
  'midlife',
  'senior',
  'village',
];

export type SettingsState = {
  version: 1;
  language: Language;
  easyMode: boolean;
  oviQuiet: boolean;
  lowLiteracy: boolean;
  disguiseMode: boolean;
  onboarded: boolean;
  lastPeriod: string | null;
  lifeStage: ReadonlyArray<LifeStage>;
  pinHash: string | null;
  pinSalt: string | null;
  pinFailures: number;
  pinLockedUntil: number | null;
  decoyPinHash: string | null;
  decoyPinSalt: string | null;
  remindersEnabled: boolean;
  reminderTime: string;
  /** Up to 3 chosen reminder times a day. reminderTime stays as the first time. */
  reminderTimes: string[];
  periodReminderEnabled: boolean;
  syncCode: string | null;
};

export const SETTINGS_KEY = 'ovisphere.settings.v1';

export const DEFAULT_SETTINGS: SettingsState = {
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
  reminderTime: DEFAULT_REMINDER_TIME,
  reminderTimes: [DEFAULT_REMINDER_TIME],
  periodReminderEnabled: false,
  syncCode: null,
};

export function createDefaultSettings(): SettingsState {
  return { ...DEFAULT_SETTINGS, lifeStage: [] };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function cleanLastPeriod(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return value;
}

function cleanLifeStage(value: unknown): ReadonlyArray<LifeStage> {
  if (!Array.isArray(value)) return [];
  const picked: LifeStage[] = [];
  for (const item of value) {
    if (typeof item === 'string' && (LIFE_STAGES as ReadonlyArray<string>).includes(item)) {
      if (!picked.includes(item as LifeStage)) picked.push(item as LifeStage);
    }
  }
  return picked;
}

export function sanitizeSettings(input: unknown): SettingsState {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const defaults = createDefaultSettings();
  const hasPin = isNonEmptyString(raw.pinHash) && isNonEmptyString(raw.pinSalt);
  const hasDecoy = hasPin && isNonEmptyString(raw.decoyPinHash) && isNonEmptyString(raw.decoyPinSalt);
  const rawFailures =
    typeof raw.pinFailures === 'number' && Number.isFinite(raw.pinFailures)
      ? Math.floor(raw.pinFailures)
      : 0;
  const pinFailures = Math.min(Math.max(0, rawFailures), 100);
  const rawLockedUntil =
    typeof raw.pinLockedUntil === 'number' &&
    Number.isFinite(raw.pinLockedUntil) &&
    raw.pinLockedUntil > 0
      ? raw.pinLockedUntil
      : null;
  const syncCode =
    typeof raw.syncCode === 'string' ? normalizeRecoveryCode(raw.syncCode) : null;
  const rawTimes = Array.isArray(raw.reminderTimes)
    ? raw.reminderTimes.filter((item): item is string => typeof item === 'string')
    : [];
  const fromList = clampDailyTimes(rawTimes);
  const fallbackTime = isReminderTime(raw.reminderTime) ? raw.reminderTime : defaults.reminderTime;
  const reminderTimes = fromList.length > 0 ? fromList : [fallbackTime];
  return {
    version: 1,
    language: isLanguage(raw.language) ? raw.language : defaults.language,
    easyMode: typeof raw.easyMode === 'boolean' ? raw.easyMode : defaults.easyMode,
    oviQuiet: typeof raw.oviQuiet === 'boolean' ? raw.oviQuiet : defaults.oviQuiet,
    lowLiteracy: typeof raw.lowLiteracy === 'boolean' ? raw.lowLiteracy : defaults.lowLiteracy,
    disguiseMode: hasDecoy && raw.disguiseMode === true,
    onboarded: typeof raw.onboarded === 'boolean' ? raw.onboarded : defaults.onboarded,
    lastPeriod: cleanLastPeriod(raw.lastPeriod),
    lifeStage: cleanLifeStage(raw.lifeStage),
    pinHash: hasPin ? (raw.pinHash as string) : null,
    pinSalt: hasPin ? (raw.pinSalt as string) : null,
    pinFailures: hasPin ? pinFailures : 0,
    pinLockedUntil: hasPin ? rawLockedUntil : null,
    decoyPinHash: hasDecoy ? (raw.decoyPinHash as string) : null,
    decoyPinSalt: hasDecoy ? (raw.decoyPinSalt as string) : null,
    remindersEnabled:
      typeof raw.remindersEnabled === 'boolean' ? raw.remindersEnabled : defaults.remindersEnabled,
    reminderTime: reminderTimes[0],
    reminderTimes,
    periodReminderEnabled:
      typeof raw.periodReminderEnabled === 'boolean'
        ? raw.periodReminderEnabled
        : defaults.periodReminderEnabled,
    syncCode,
  };
}

/** Settings for a new profile on a shared phone. Keeps the app language and the
 * family recovery code, but starts with fresh personal choices. */
export function seedProfileSettings(base: SettingsState): SettingsState {
  return {
    ...createDefaultSettings(),
    language: base.language,
    syncCode: base.syncCode,
  };
}

export function parseStoredSettings(raw: string | null): SettingsState {
  if (!raw) return createDefaultSettings();
  try {
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return createDefaultSettings();
  }
}

export function lastPeriodFromChoice(choice: DateChoice, now: Date = new Date()): string | null {
  if (choice === 'today') return toISODate(now);
  if (choice === 'yesterday') return toISODate(addDays(now, -1));
  return null;
}

export function lifeStageFromChoice(choice: string): ReadonlyArray<LifeStage> {
  const mapping: Record<string, LifeStage> = {
    girl: 'girl',
    woman: 'woman',
    homemaker: 'homemaker',
    mother: 'mother',
    midlife: 'midlife',
    senior: 'senior',
    village: 'village',
  };
  const picked: LifeStage[] = [];
  for (const key of Object.keys(mapping)) {
    if (choice.includes(key)) picked.push(mapping[key]);
  }
  return picked;
}

export function lifeStageToString(stage: ReadonlyArray<LifeStage>): string {
  if (stage.length === 0) return 'none';
  if (stage.length === 1) return stage[0];
  return stage.join('|');
}
