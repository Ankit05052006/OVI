import { describe, expect, it } from 'vitest';

import {
  createDefaultTrackers,
  createMedicine,
  isMedicineTaken,
  menopauseSummary,
  pcosSummary,
  sanitizeTrackers,
  SCREENING_KINDS,
  sortReminders,
  toggleMedicineTaken,
} from '../src/features/trackers/trackers';

describe('PCOS/PCOD pattern tracker', () => {
  it('flags irregular cycles gently without a diagnosis', () => {
    const summary = pcosSummary([
      { dateISO: '2026-10-01', cycleLengthDays: 40, acne: 2, hairGrowth: 1, weightKg: null },
      { dateISO: '2026-11-01', cycleLengthDays: 30, acne: 2, hairGrowth: 1, weightKg: null },
    ]);
    expect(summary.logged).toBe(2);
    expect(summary.irregularCycles).toBe(true);
    expect(summary.averageCycle).toBe(35);
    expect(summary.flags).toContain('pcos.flag.irregular');
    expect(summary.flags).toContain('pcos.flag.acne');
    expect(summary.flags).not.toContain('pcos.flag.hair');
  });

  it('handles no logs', () => {
    const summary = pcosSummary([]);
    expect(summary.logged).toBe(0);
    expect(summary.averageCycle).toBeNull();
    expect(summary.flags).toEqual([]);
  });
});

describe('midlife tracker', () => {
  it('averages hot flashes, sleep, mood and joint pain', () => {
    const summary = menopauseSummary([
      { dateISO: '2026-12-18', hotFlashes: 2, sleep: 1, mood: 2, jointPain: 1 },
      { dateISO: '2026-12-19', hotFlashes: 0, sleep: 3, mood: 2, jointPain: 1 },
    ]);
    expect(summary.logged).toBe(2);
    expect(summary.averageHotFlashes).toBe(1);
    expect(summary.averageSleep).toBe(2);
    expect(summary.averageMood).toBe(2);
    expect(summary.averageJointPain).toBe(1);
  });
});

describe('medicine reminders', () => {
  it('ticks a medicine as taken for the day and can undo it', () => {
    let rem = createMedicine('Iron tablet', '20:00', 'm1');
    expect(isMedicineTaken(rem, '2026-12-19')).toBe(false);
    rem = toggleMedicineTaken(rem, '2026-12-19');
    expect(isMedicineTaken(rem, '2026-12-19')).toBe(true);
    rem = toggleMedicineTaken(rem, '2026-12-19');
    expect(isMedicineTaken(rem, '2026-12-19')).toBe(false);
  });

  it('sorts reminders by time', () => {
    const sorted = sortReminders([
      createMedicine('Evening', '20:00', 'a'),
      createMedicine('Morning', '08:00', 'b'),
    ]);
    expect(sorted.map((r) => r.name)).toEqual(['Morning', 'Evening']);
  });
});

describe('tracker storage safety', () => {
  it('has five screening reminder types and keeps only clean data', () => {
    expect(SCREENING_KINDS).toHaveLength(5);
    const cleaned = sanitizeTrackers({
      pcos: [{ dateISO: '2026-12-19', cycleLengthDays: -5, acne: 9, hairGrowth: 2 }],
      medicines: [{ id: 'm1', name: 'Tablet', time: '99:99', takenDates: ['2026-12-19', 5] }],
      emergency: { bloodGroup: 'B+', allergies: 12 },
    });
    expect(cleaned.pcos[0].cycleLengthDays).toBeNull();
    expect(cleaned.pcos[0].acne).toBe(0);
    expect(cleaned.medicines[0].time).toBe('08:00');
    expect(cleaned.medicines[0].takenDates).toEqual(['2026-12-19']);
    expect(cleaned.screenings).toHaveLength(5);
    expect(cleaned.emergency.bloodGroup).toBe('B+');
    expect(cleaned.emergency.allergies).toBe('');
    expect(sanitizeTrackers(null)).toEqual(createDefaultTrackers());
  });
});
