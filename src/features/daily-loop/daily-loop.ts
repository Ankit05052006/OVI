// Daily loop on Today: a gentle stack of optional cards.
// Morning check-in + tip, "What to cook today?", water/stretch nudge,
// daily 3-question quiz, evening "My Time" and night wind-down.
// Every card can be skipped for today and nothing breaks a streak.

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

export type LoopCardId = 'checkin' | 'cook' | 'nudge' | 'quiz' | 'mytime' | 'winddown';

export const LOOP_CARDS: ReadonlyArray<LoopCardId> = [
  'checkin',
  'cook',
  'nudge',
  'quiz',
  'mytime',
  'winddown',
];

export const MY_TIME_SECONDS = 15 * 60;

export function dayPartForHour(hour: number): DayPart {
  const safe = Math.max(0, Math.min(23, Math.floor(hour)));
  if (safe >= 5 && safe < 12) return 'morning';
  if (safe >= 12 && safe < 17) return 'afternoon';
  if (safe >= 17 && safe < 21) return 'evening';
  return 'night';
}

export function dayPartOf(date: Date): DayPart {
  return dayPartForHour(date.getHours());
}

const ORDER_BY_PART: Readonly<Record<DayPart, ReadonlyArray<LoopCardId>>> = {
  morning: ['checkin', 'cook', 'nudge', 'quiz', 'mytime', 'winddown'],
  afternoon: ['cook', 'nudge', 'quiz', 'checkin', 'mytime', 'winddown'],
  evening: ['quiz', 'cook', 'mytime', 'nudge', 'checkin', 'winddown'],
  night: ['winddown', 'mytime', 'quiz', 'cook', 'nudge', 'checkin'],
};

/** All six cards, ordered for the time of day. */
export function orderedLoopCards(part: DayPart): LoopCardId[] {
  return [...ORDER_BY_PART[part]];
}

/** Ovi line for the time of day. */
export function oviKeyForPart(part: DayPart): string {
  if (part === 'morning') return 'ovi.morning';
  if (part === 'afternoon') return 'ovi.afternoon';
  if (part === 'evening') return 'ovi.evening';
  return 'ovi.night';
}

export type LoopState = {
  date: string;
  skipped: LoopCardId[];
  done: LoopCardId[];
};

export function createLoopState(dateISO: string): LoopState {
  return { date: dateISO, skipped: [], done: [] };
}

function isCardId(value: unknown): value is LoopCardId {
  return typeof value === 'string' && (LOOP_CARDS as ReadonlyArray<string>).includes(value);
}

/** Stored state only counts for the same day. A new day starts fresh. */
export function sanitizeLoopState(value: unknown, dateISO: string): LoopState {
  if (!value || typeof value !== 'object') return createLoopState(dateISO);
  const raw = value as Record<string, unknown>;
  if (raw.date !== dateISO) return createLoopState(dateISO);
  const clean = (list: unknown): LoopCardId[] =>
    Array.isArray(list) ? LOOP_CARDS.filter((id) => list.includes(id)) : [];
  const skipped = clean(raw.skipped);
  const done = clean(raw.done).filter((id) => !skipped.includes(id));
  return { date: dateISO, skipped, done };
}

export function skipLoopCard(state: LoopState, id: LoopCardId): LoopState {
  return {
    date: state.date,
    skipped: LOOP_CARDS.filter((card) => card === id || state.skipped.includes(card)),
    done: state.done.filter((card) => card !== id),
  };
}

export function completeLoopCard(state: LoopState, id: LoopCardId): LoopState {
  return {
    date: state.date,
    skipped: state.skipped.filter((card) => card !== id),
    done: LOOP_CARDS.filter((card) => card === id || state.done.includes(card)),
  };
}

/** Cards to show today: ordered for the day part, without the cards skipped for today. */
export function visibleLoopCards(part: DayPart, state: LoopState): LoopCardId[] {
  return orderedLoopCards(part).filter((id) => !state.skipped.includes(id));
}
