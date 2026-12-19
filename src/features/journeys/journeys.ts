// 30-day guided journeys. No punishment for missed days.

export type JourneyId =
  | 'iron'
  | 'sleep'
  | 'bones-40'
  | 'calm'
  | 'pcos-week'
  | 'first-period'
  | 'gentle-60';

export type JourneyDef = {
  id: JourneyId;
  titleKey: string;
  bodyKey: string;
  lifeStages: ReadonlyArray<string>;
  days: number;
};

export const JOURNEYS: ReadonlyArray<JourneyDef> = [
  { id: 'iron', titleKey: 'journeys.iron', bodyKey: 'journeys.ironBody', lifeStages: ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior'], days: 30 },
  { id: 'sleep', titleKey: 'journeys.sleep', bodyKey: 'journeys.sleepBody', lifeStages: ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior'], days: 30 },
  { id: 'bones-40', titleKey: 'journeys.bones', bodyKey: 'journeys.bonesBody', lifeStages: ['woman', 'homemaker', 'mother', 'midlife', 'senior'], days: 30 },
  { id: 'calm', titleKey: 'journeys.calm', bodyKey: 'journeys.calmBody', lifeStages: ['girl', 'woman', 'homemaker', 'mother', 'midlife', 'senior'], days: 30 },
  { id: 'pcos-week', titleKey: 'journeys.pcos', bodyKey: 'journeys.pcosBody', lifeStages: ['girl', 'woman', 'midlife'], days: 7 },
  { id: 'first-period', titleKey: 'journeys.firstPeriod', bodyKey: 'journeys.firstPeriodBody', lifeStages: ['girl'], days: 30 },
  { id: 'gentle-60', titleKey: 'journeys.gentle', bodyKey: 'journeys.gentleBody', lifeStages: ['midlife', 'senior'], days: 30 },
];

export type TaskKind = 'recipe' | 'move' | 'learn' | 'game' | 'rest' | 'checkin';

export type JourneyTask = {
  day: number;
  kind: TaskKind;
  titleKey: string;
  minutes: number;
};

const CYCLE: ReadonlyArray<{ kind: TaskKind; titleKey: string; minutes: number }> = [
  { kind: 'recipe', titleKey: 'journeys.task.recipe', minutes: 20 },
  { kind: 'move', titleKey: 'journeys.task.move', minutes: 5 },
  { kind: 'learn', titleKey: 'journeys.task.learn', minutes: 3 },
  { kind: 'game', titleKey: 'journeys.task.game', minutes: 3 },
  { kind: 'checkin', titleKey: 'journeys.task.checkin', minutes: 1 },
  { kind: 'recipe', titleKey: 'journeys.task.recipe', minutes: 15 },
  { kind: 'rest', titleKey: 'journeys.task.rest', minutes: 5 },
];

export function journeyTask(day: number): JourneyTask {
  const index = (Math.max(1, day) - 1) % CYCLE.length;
  return { day, ...CYCLE[index] };
}

export type JourneyProgress = {
  version: 1;
  active: Partial<Record<JourneyId, { completedDays: number[]; lastDay: number }>>;
};

export function createDefaultProgress(): JourneyProgress {
  return { version: 1, active: {} };
}

export function completeJourneyDay(
  progress: JourneyProgress,
  journeyId: JourneyId,
  day: number,
): JourneyProgress {
  const existing = progress.active[journeyId] ?? { completedDays: [], lastDay: 0 };
  if (existing.completedDays.includes(day)) return progress;
  const completedDays = [...existing.completedDays, day].sort((a, b) => a - b);
  return {
    ...progress,
    active: {
      ...progress.active,
      [journeyId]: { completedDays, lastDay: Math.max(existing.lastDay, day) },
    },
  };
}

/** Next suggested day. Missed days never reset progress. */
export function nextJourneyDay(progress: JourneyProgress, journeyId: JourneyId, totalDays = 30): number | null {
  const done = progress.active[journeyId]?.completedDays ?? [];
  for (let day = 1; day <= totalDays; day += 1) {
    if (!done.includes(day)) return day;
  }
  return null;
}

export function sanitizeProgress(value: unknown): JourneyProgress {
  if (!value || typeof value !== 'object') return createDefaultProgress();
  const raw = (value as Record<string, unknown>).active;
  if (!raw || typeof raw !== 'object') return createDefaultProgress();
  const active: JourneyProgress['active'] = {};
  for (const j of JOURNEYS) {
    const entry = (raw as Record<string, unknown>)[j.id];
    if (!entry || typeof entry !== 'object') continue;
    const days = Array.isArray((entry as Record<string, unknown>).completedDays)
      ? ((entry as Record<string, unknown>).completedDays as unknown[])
          .filter((d): d is number => typeof d === 'number' && Number.isInteger(d) && d >= 1 && d <= j.days)
      : [];
    if (days.length > 0) active[j.id] = { completedDays: [...new Set(days)].sort((a, b) => a - b), lastDay: Math.max(...days) };
  }
  return { version: 1, active };
}
