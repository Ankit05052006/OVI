// Health import data model. All imported readings stay on the phone in
// encrypted storage. Nothing here sends data to a server or analytics.

export type HealthMetric = 'steps' | 'sleep' | 'heartRate' | 'exercise';

export const HEALTH_METRICS: ReadonlyArray<HealthMetric> = ['steps', 'sleep', 'heartRate', 'exercise'];

export const METRIC_RANGE: Readonly<Record<HealthMetric, { min: number; max: number }>> = {
  steps: { min: 1, max: 200000 },
  // Sleep and exercise are kept in minutes.
  sleep: { min: 1, max: 1440 },
  heartRate: { min: 20, max: 260 },
  exercise: { min: 1, max: 1440 },
};

export type ReadingSource = 'device' | 'manual';

export type HealthReading = {
  id: string;
  metric: HealthMetric;
  dateISO: string;
  value: number;
  source: ReadingSource;
};

export type HealthImportState = {
  version: 1;
  readings: HealthReading[];
  lastImportISO: string | null;
};

export type ReadingInput = {
  metric: HealthMetric;
  dateISO: string;
  value: number;
  source: ReadingSource;
};

export const HEALTH_IMPORT_KEY = 'ovisphere.health-import.v1';
export const MAX_READINGS = 2000;

export function createEmptyHealthImport(): HealthImportState {
  return { version: 1, readings: [], lastImportISO: null };
}

export function isHealthMetric(value: unknown): value is HealthMetric {
  return typeof value === 'string' && (HEALTH_METRICS as ReadonlyArray<string>).includes(value);
}

export function isValidDateISO(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export function isValidReadingValue(metric: HealthMetric, value: unknown): value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) return false;
  const range = METRIC_RANGE[metric];
  return value >= range.min && value <= range.max;
}

export function parseReadingInput(
  metric: HealthMetric,
  raw: string,
): { ok: true; value: number } | { ok: false; min: number; max: number } {
  const range = METRIC_RANGE[metric];
  const text = raw.trim();
  if (!/^-?\d+$/.test(text)) return { ok: false, ...range };
  const value = Number(text);
  if (!isValidReadingValue(metric, value)) return { ok: false, ...range };
  return { ok: true, value };
}

function readingKey(input: Pick<ReadingInput, 'metric' | 'dateISO' | 'value' | 'source'>): string {
  return `${input.metric}|${input.dateISO}|${input.value}|${input.source}`;
}

function makeReadingId(input: Pick<ReadingInput, 'metric' | 'dateISO' | 'value' | 'source'>): string {
  return `${input.metric}-${input.dateISO}-${input.value}-${input.source}`;
}

export function addReading(
  state: HealthImportState,
  input: ReadingInput,
): { state: HealthImportState; added: boolean; reading: HealthReading | null } {
  if (!isHealthMetric(input.metric) || !isValidDateISO(input.dateISO) || !isValidReadingValue(input.metric, input.value)) {
    return { state, added: false, reading: null };
  }
  if (input.source !== 'device' && input.source !== 'manual') return { state, added: false, reading: null };
  const key = readingKey(input);
  const existing = state.readings.find((r) => readingKey(r) === key);
  if (existing) return { state, added: false, reading: existing };
  const reading: HealthReading = {
    id: makeReadingId(input),
    metric: input.metric,
    dateISO: input.dateISO,
    value: input.value,
    source: input.source,
  };
  const readings = [...state.readings, reading].slice(-MAX_READINGS);
  return { state: { ...state, readings }, added: true, reading };
}

/** Merges device readings. Duplicates (same metric, date, value and source) are skipped. */
export function mergeImportedReadings(
  state: HealthImportState,
  incoming: ReadonlyArray<Omit<ReadingInput, 'source'> & { source?: ReadingSource }>,
  importedISO: string,
): { state: HealthImportState; added: number; skipped: number } {
  let next = state;
  let added = 0;
  let skipped = 0;
  for (const item of incoming) {
    const result = addReading(next, {
      metric: item.metric,
      dateISO: item.dateISO,
      value: item.value,
      source: item.source ?? 'device',
    });
    if (result.reading === null) {
      skipped += 1;
      continue;
    }
    if (result.added) added += 1;
    else skipped += 1;
    next = result.state;
  }
  return {
    state: { ...next, lastImportISO: isValidDateISO(importedISO) ? importedISO : next.lastImportISO },
    added,
    skipped,
  };
}

export function clearHealthImport(): HealthImportState {
  return createEmptyHealthImport();
}

/** Keeps only clean readings and drops bad stored data without penalty. */
export function sanitizeHealthImport(value: unknown): HealthImportState {
  if (!value || typeof value !== 'object') return createEmptyHealthImport();
  const raw = value as Record<string, unknown>;
  const list = Array.isArray(raw.readings) ? raw.readings : [];
  const readings: HealthReading[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    if (!isHealthMetric(r.metric)) continue;
    if (!isValidDateISO(r.dateISO)) continue;
    if (!isValidReadingValue(r.metric, r.value)) continue;
    if (r.source !== 'device' && r.source !== 'manual') continue;
    const input = { metric: r.metric, dateISO: r.dateISO, value: r.value, source: r.source as ReadingSource };
    const key = readingKey(input);
    if (seen.has(key)) continue;
    seen.add(key);
    readings.push({ id: makeReadingId(input), ...input });
  }
  return {
    version: 1,
    readings: readings.slice(-MAX_READINGS),
    lastImportISO: isValidDateISO(raw.lastImportISO) ? raw.lastImportISO : null,
  };
}

export type HealthSummary = {
  readingCount: number;
  stepsTotal: number;
  sleepAvgMinutes: number | null;
  latestHeartRate: number | null;
  exerciseTotal: number;
};

export function summarizeHealth(state: HealthImportState): HealthSummary {
  let stepsTotal = 0;
  let sleepSum = 0;
  let sleepCount = 0;
  let exerciseTotal = 0;
  let latestHeartRate: number | null = null;
  let latestHeartDate = '';
  for (const reading of state.readings) {
    if (reading.metric === 'steps') stepsTotal += reading.value;
    if (reading.metric === 'exercise') exerciseTotal += reading.value;
    if (reading.metric === 'sleep') {
      sleepSum += reading.value;
      sleepCount += 1;
    }
    if (reading.metric === 'heartRate' && reading.dateISO >= latestHeartDate) {
      latestHeartDate = reading.dateISO;
      latestHeartRate = reading.value;
    }
  }
  return {
    readingCount: state.readings.length,
    stepsTotal,
    sleepAvgMinutes: sleepCount > 0 ? Math.round(sleepSum / sleepCount) : null,
    latestHeartRate,
    exerciseTotal,
  };
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  if (hours === 0) return `${rest}m`;
  return `${hours}h ${rest}m`;
}

/** Returns the ISO date 6 days before the given day (a 7-day window with today). */
export function sevenDaysBefore(dateISO: string): string {
  const time = Date.parse(`${dateISO}T00:00:00.000Z`);
  if (!Number.isFinite(time)) return dateISO;
  return new Date(time - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
