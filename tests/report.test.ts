import { describe, expect, it } from 'vitest';

import type { Translate } from '../src/i18n/use-t';
import en from '../src/i18n/locales/en.json';
import type { CycleRecord, DayEntry } from '../src/lib/cycles';
import { buildDoctorReport } from '../src/lib/report';

const dict = en as Record<string, string>;

const t = ((key: string, params?: Record<string, string | number>) => {
  let text = dict[key] ?? key;
  for (const [name, value] of Object.entries(params ?? {})) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}) as Translate;

const cycles: CycleRecord[] = [
  { id: 'cycle-2026-11-01', startDate: '2026-11-01', endDate: '2026-11-05' },
  { id: 'cycle-2026-11-29', startDate: '2026-11-29', endDate: '2026-12-03' },
];

const entries: DayEntry[] = [
  {
    date: '2026-12-17',
    flow: 4,
    cramps: 3,
    mood: 3,
    energy: 3,
    sleep: 3,
    note: 'Felt fine today',
    updatedAt: '2026-12-17T10:00:00.000Z',
  },
];

describe('doctor report', () => {
  it('summarises periods, check-ins and notes', () => {
    const report = buildDoctorReport({ cycles, entries, todayISO: '2026-12-17', language: 'en', t });
    const lines = report.split('\n');
    expect(lines[0]).toBe('Ovisphere health report');
    expect(report).toContain('This report is not a diagnosis. Show it to a doctor.');
    expect(report).toContain('Periods logged: 2');
    expect(report).toContain('Average cycle: 28 days (shortest 28, longest 28)');
    expect(report).toContain('Cycles vary a lot: no');
    expect(report).toContain('Typical period: 5 days');
    expect(report).toContain('- 1–5 Nov (5 days)');
    expect(report).toContain('Days with a check-in: 1');
    expect(report).toContain('Days with heavy flow: 1');
    expect(report).toContain('Days with strong cramps: 1');
    expect(report).toContain('- 17 Dec: Felt fine today');
    expect(report.endsWith('\n')).toBe(true);
  });

  it('marks an open period as ongoing', () => {
    const report = buildDoctorReport({
      cycles: [{ id: 'cycle-2026-12-15', startDate: '2026-12-15', endDate: null }],
      entries: [],
      todayISO: '2026-12-17',
      language: 'en',
      t,
    });
    expect(report).toContain('- 15–17 Dec (Ongoing)');
    expect(report).toContain('Not enough periods to measure cycle length yet.');
    expect(report).not.toContain('Typical period');
  });

  it('handles empty data', () => {
    const report = buildDoctorReport({ cycles: [], entries: [], todayISO: '2026-12-17', language: 'en', t });
    expect(report).toContain('No periods or check-ins logged yet.');
    expect(report).not.toContain('Days with a check-in');
  });

  it('uses the selected language', () => {
    const report = buildDoctorReport({ cycles, entries, todayISO: '2026-12-17', language: 'hi', t });
    expect(report).toContain('- 1–5 नव॰ (5 days)');
  });
});
