// Life-stage trackers. Gentle patterns, never a diagnosis.

export type Severity = 0 | 1 | 2 | 3;

export type PcosLog = {
  dateISO: string;
  cycleLengthDays: number | null;
  acne: Severity;
  hairGrowth: Severity;
  weightKg: number | null;
};

export type MenopauseLog = {
  dateISO: string;
  hotFlashes: Severity;
  sleep: 1 | 2 | 3;
  mood: 1 | 2 | 3;
  jointPain: Severity;
};

export type MedicineReminder = {
  id: string;
  name: string;
  time: string;
  takenDates: string[];
};

export type ScreeningKind = 'mammogram' | 'pap-smear' | 'thyroid' | 'diabetes' | 'bone-density';

export type ScreeningReminder = {
  kind: ScreeningKind;
  enabled: boolean;
  lastDoneISO: string | null;
};

export type EmergencyCard = {
  bloodGroup: string;
  allergies: string;
  medicines: string;
  familyContact: string;
  note: string;
};

export type TrackerState = {
  version: 1;
  pcos: PcosLog[];
  menopause: MenopauseLog[];
  medicines: MedicineReminder[];
  screenings: ScreeningReminder[];
  emergency: EmergencyCard;
};

export const SCREENING_KINDS: ReadonlyArray<ScreeningKind> = [
  'mammogram',
  'pap-smear',
  'thyroid',
  'diabetes',
  'bone-density',
];

export function createDefaultTrackers(): TrackerState {
  return {
    version: 1,
    pcos: [],
    menopause: [],
    medicines: [],
    screenings: SCREENING_KINDS.map((kind) => ({ kind, enabled: false, lastDoneISO: null })),
    emergency: { bloodGroup: '', allergies: '', medicines: '', familyContact: '', note: '' },
  };
}

export type PcosSummary = {
  logged: number;
  irregularCycles: boolean;
  averageCycle: number | null;
  averageAcne: number;
  averageHair: number;
  flags: string[];
};

export function pcosSummary(logs: ReadonlyArray<PcosLog>): PcosSummary {
  const lengths = logs.map((l) => l.cycleLengthDays).filter((v): v is number => typeof v === 'number' && v > 0);
  const averageCycle =
    lengths.length > 0 ? Math.round((lengths.reduce((sum, v) => sum + v, 0) / lengths.length) * 10) / 10 : null;
  const irregularCycles = lengths.some((len) => len < 21 || len > 35);
  const averageAcne = logs.length ? logs.reduce((sum, l) => sum + l.acne, 0) / logs.length : 0;
  const averageHair = logs.length ? logs.reduce((sum, l) => sum + l.hairGrowth, 0) / logs.length : 0;
  const flags: string[] = [];
  if (irregularCycles) flags.push('pcos.flag.irregular');
  if (averageAcne >= 2) flags.push('pcos.flag.acne');
  if (averageHair >= 2) flags.push('pcos.flag.hair');
  return { logged: logs.length, irregularCycles, averageCycle, averageAcne, averageHair, flags };
}

export type MenopauseSummary = {
  logged: number;
  averageHotFlashes: number;
  averageSleep: number;
  averageMood: number;
  averageJointPain: number;
};

export function menopauseSummary(logs: ReadonlyArray<MenopauseLog>): MenopauseSummary {
  if (logs.length === 0) {
    return { logged: 0, averageHotFlashes: 0, averageSleep: 0, averageMood: 0, averageJointPain: 0 };
  }
  const avg = (pick: (log: MenopauseLog) => number) =>
    Math.round((logs.reduce((sum, log) => sum + pick(log), 0) / logs.length) * 10) / 10;
  return {
    logged: logs.length,
    averageHotFlashes: avg((l) => l.hotFlashes),
    averageSleep: avg((l) => l.sleep),
    averageMood: avg((l) => l.mood),
    averageJointPain: avg((l) => l.jointPain),
  };
}

export function isMedicineTaken(reminder: MedicineReminder, dateISO: string): boolean {
  return reminder.takenDates.includes(dateISO);
}

export function toggleMedicineTaken(reminder: MedicineReminder, dateISO: string): MedicineReminder {
  const takenDates = reminder.takenDates.includes(dateISO)
    ? reminder.takenDates.filter((d) => d !== dateISO)
    : [...reminder.takenDates, dateISO].slice(-400);
  return { ...reminder, takenDates };
}

export function sortReminders(reminders: ReadonlyArray<MedicineReminder>): MedicineReminder[] {
  return [...reminders].sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
}

export function createMedicine(name: string, time: string, id: string): MedicineReminder {
  return { id, name: name.trim(), time, takenDates: [] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function sanitizeTrackers(value: unknown): TrackerState {
  const base = createDefaultTrackers();
  if (!isRecord(value)) return base;
  const clampSeverity = (v: unknown): Severity =>
    typeof v === 'number' && v >= 0 && v <= 3 ? (Math.floor(v) as Severity) : 0;
  const pcos: PcosLog[] = Array.isArray(value.pcos)
    ? value.pcos
        .filter(isRecord)
        .filter((l) => typeof l.dateISO === 'string')
        .slice(-400)
        .map((l) => ({
          dateISO: l.dateISO as string,
          cycleLengthDays:
            typeof l.cycleLengthDays === 'number' && l.cycleLengthDays > 0 && l.cycleLengthDays < 400
              ? l.cycleLengthDays
              : null,
          acne: clampSeverity(l.acne),
          hairGrowth: clampSeverity(l.hairGrowth),
          weightKg: typeof l.weightKg === 'number' && l.weightKg > 0 && l.weightKg < 400 ? l.weightKg : null,
        }))
    : [];
  const menopause: MenopauseLog[] = Array.isArray(value.menopause)
    ? value.menopause
        .filter(isRecord)
        .filter((l) => typeof l.dateISO === 'string')
        .slice(-400)
        .map((l) => ({
          dateISO: l.dateISO as string,
          hotFlashes: clampSeverity(l.hotFlashes),
          sleep: (l.sleep === 1 || l.sleep === 2 || l.sleep === 3 ? l.sleep : 2) as 1 | 2 | 3,
          mood: (l.mood === 1 || l.mood === 2 || l.mood === 3 ? l.mood : 2) as 1 | 2 | 3,
          jointPain: clampSeverity(l.jointPain),
        }))
    : [];
  const medicines: MedicineReminder[] = Array.isArray(value.medicines)
    ? value.medicines
        .filter(isRecord)
        .filter((m) => typeof m.id === 'string' && typeof m.name === 'string' && m.name.trim().length > 0)
        .map((m) => ({
          id: m.id as string,
          name: (m.name as string).slice(0, 80),
          time: typeof m.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time) ? m.time : '08:00',
          takenDates: Array.isArray(m.takenDates)
            ? m.takenDates.filter((d): d is string => typeof d === 'string').slice(-400)
            : [],
        }))
    : [];
  const screenings: ScreeningReminder[] = SCREENING_KINDS.map((kind) => {
    const saved = Array.isArray(value.screenings)
      ? (value.screenings as unknown[]).find((s) => isRecord(s) && s.kind === kind)
      : undefined;
    if (isRecord(saved)) {
      return {
        kind,
        enabled: saved.enabled === true,
        lastDoneISO: typeof saved.lastDoneISO === 'string' ? saved.lastDoneISO : null,
      };
    }
    return { kind, enabled: false, lastDoneISO: null };
  });
  const emergencyRaw = isRecord(value.emergency) ? value.emergency : {};
  const text = (field: unknown) => (typeof field === 'string' ? field.slice(0, 200) : '');
  return {
    version: 1,
    pcos,
    menopause,
    medicines,
    screenings,
    emergency: {
      bloodGroup: text(emergencyRaw.bloodGroup),
      allergies: text(emergencyRaw.allergies),
      medicines: text(emergencyRaw.medicines),
      familyContact: text(emergencyRaw.familyContact),
      note: text(emergencyRaw.note),
    },
  };
}
