import type { DayEntry, CycleRecord } from '@/lib/cycles';
import {
  BAZAAR_SEASONS,
  FESTIVAL_GUIDES,
  FOOD_PRICES,
  REMEDIES,
  type BazaarSeason,
  type FestivalGuide,
  type FoodPrice,
  type Remedy,
} from './content';

export function remedyById(id: string): Remedy | undefined {
  return REMEDIES.find((r) => r.id === id);
}

export function bazaarForMonth(month: number): BazaarSeason {
  return BAZAAR_SEASONS.find((s) => s.months.includes(month)) ?? BAZAAR_SEASONS[0];
}

export function guidesForMonth(month: number): FestivalGuide[] {
  return FESTIVAL_GUIDES.filter((g) => g.months.includes(month));
}

export type BasketResult = {
  items: FoodPrice[];
  total: number;
  covered: Array<'iron' | 'protein' | 'calcium'>;
  missing: Array<'iron' | 'protein' | 'calcium'>;
};

/** Cheapest basket that covers the three key nutrients within a budget. */
export function budgetBasket(budget: number, prices: ReadonlyArray<FoodPrice> = FOOD_PRICES): BasketResult {
  const wanted: Array<'iron' | 'protein' | 'calcium'> = ['iron', 'protein', 'calcium'];
  const chosen: FoodPrice[] = [];
  let total = 0;
  let covered = new Set<FoodPrice['nutrients'][number]>();
  let remaining = budget;
  while (remaining > 0) {
    const coveredNow = covered;
    const useful = prices
      .filter((p) => p.price <= remaining && p.nutrients.some((n) => !coveredNow.has(n)))
      .sort((a, b) => b.nutrients.filter((n) => !coveredNow.has(n)).length / b.price - a.nutrients.filter((n) => !coveredNow.has(n)).length / a.price);
    if (useful.length === 0) break;
    const pick = useful[0];
    chosen.push(pick);
    total += pick.price;
    remaining -= pick.price;
    covered = new Set([...covered, ...pick.nutrients]);
  }
  return {
    items: chosen,
    total,
    covered: wanted.filter((n) => covered.has(n)),
    missing: wanted.filter((n) => !covered.has(n)),
  };
}

export type SavingsGroup = {
  version: 1;
  name: string;
  monthly: number;
  members: string[];
  goal: number;
  months: Array<{ paidBy: string[]; amount: number }>;
  payoutIndex: number;
};

export function createSavingsGroup(name: string, monthly: number, members: string[], goal: number): SavingsGroup {
  return {
    version: 1,
    name: name.trim().slice(0, 60),
    monthly: Math.max(0, Math.round(monthly)),
    members: members.map((m) => m.trim()).filter(Boolean).slice(0, 30),
    goal: Math.max(0, Math.round(goal)),
    months: [],
    payoutIndex: 0,
  };
}

export function addSavingsMonth(group: SavingsGroup, paidBy: string[]): SavingsGroup {
  const paid = paidBy.filter((m) => group.members.includes(m));
  if (paid.length === 0) return group;
  return {
    ...group,
    months: [...group.months, { paidBy: [...new Set(paid)], amount: paid.length * group.monthly }],
  };
}

export function savingsTotal(group: SavingsGroup): number {
  return group.months.reduce((sum, m) => sum + m.amount, 0);
}

export function savingsProgress(group: SavingsGroup): number {
  if (group.goal <= 0) return 0;
  return Math.min(1, Math.round((savingsTotal(group) / group.goal) * 100) / 100);
}

export function nextPayoutMember(group: SavingsGroup): string | null {
  if (group.members.length === 0) return null;
  return group.members[group.payoutIndex % group.members.length];
}

export function advancePayout(group: SavingsGroup): SavingsGroup {
  if (group.members.length === 0) return group;
  return { ...group, payoutIndex: (group.payoutIndex + 1) % group.members.length };
}

export function sanitizeSavings(value: unknown): SavingsGroup | null {
  if (!value || typeof value !== 'object') return null;
  const r = value as Record<string, unknown>;
  if (!Array.isArray(r.members) || typeof r.name !== 'string') return null;
  const members = r.members.filter((m): m is string => typeof m === 'string').slice(0, 30);
  const months = Array.isArray(r.months)
    ? r.months
        .filter((m): m is Record<string, unknown> => Boolean(m) && typeof m === 'object')
        .map((m) => ({
          paidBy: Array.isArray(m.paidBy) ? m.paidBy.filter((x): x is string => typeof x === 'string') : [],
          amount: typeof m.amount === 'number' && m.amount >= 0 ? m.amount : 0,
        }))
        .slice(-600)
    : [];
  return {
    version: 1,
    name: r.name.slice(0, 60),
    monthly: typeof r.monthly === 'number' && r.monthly >= 0 ? r.monthly : 0,
    members,
    goal: typeof r.goal === 'number' && r.goal >= 0 ? r.goal : 0,
    months,
    payoutIndex: typeof r.payoutIndex === 'number' && r.payoutIndex >= 0 ? Math.floor(r.payoutIndex) : 0,
  };
}

/** Average mood score (1..4) over the last N logged days. Null when none are logged. */
export function moodAverage(entries: Record<string, DayEntry>, days: number = 14): number | null {
  const keys = Object.keys(entries).sort().slice(-days);
  const scores: number[] = [];
  for (const key of keys) {
    const mood = entries[key]?.mood;
    if (typeof mood === 'number' && mood > 0) scores.push(mood);
  }
  if (scores.length === 0) return null;
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}

export function moodLabel(avg: number | null): 'low' | 'okay' | 'good' | 'none' {
  if (avg === null) return 'none';
  if (avg <= 2) return 'low';
  if (avg < 3.5) return 'okay';
  return 'good';
}

export type Passport = {
  generatedOn: string;
  periodStarts: number;
  lastPeriodStart: string | null;
  symptomsLogged: number;
  averageMood: number | null;
};

export function buildPassport(
  cycles: CycleRecord[],
  entries: Record<string, DayEntry>,
  todayISO: string,
): Passport {
  const starts = cycles.map((c) => c.startDate).sort();
  return {
    generatedOn: todayISO,
    periodStarts: starts.length,
    lastPeriodStart: starts.length > 0 ? starts[starts.length - 1] : null,
    symptomsLogged: Object.keys(entries).length,
    averageMood: moodAverage(entries, 14),
  };
}

export type PassportLabels = {
  date: string;
  starts: string;
  last: string;
  symptoms: string;
  mood: string;
  never: string;
};

export function passportLines(passport: Passport, labels: PassportLabels): string[] {
  return [
    `${labels.date}: ${passport.generatedOn}`,
    `${labels.starts}: ${passport.periodStarts}`,
    `${labels.last}: ${passport.lastPeriodStart ?? labels.never}`,
    `${labels.symptoms}: ${passport.symptomsLogged}`,
    `${labels.mood}: ${passport.averageMood ?? labels.never}`,
  ];
}

export function recommendProduct(input: {
  flow: 'light' | 'medium' | 'heavy';
  insertion: 'yes' | 'no';
  budget: 'low' | 'medium';
}): 'pad' | 'cloth' | 'cup' | 'tampon' {
  if (input.budget === 'low' && input.insertion === 'no') return 'cloth';
  if (input.insertion === 'yes') {
    if (input.budget === 'medium' && input.flow !== 'heavy') return 'cup';
    if (input.flow !== 'heavy') return 'tampon';
  }
  return 'pad';
}

export type FhirBundle = {
  resourceType: 'Bundle';
  type: 'collection';
  timestamp: string;
  meta: { tag: Array<{ system: string; code: string; display: string }> };
  entry: Array<{ resource: Record<string, unknown> }>;
};

const FHIR_SYSTEM = 'https://ovisphere.app/fhir/CodeSystem/passport';

/** FHIR R4 collection bundle with the same summary as the Health Passport. Draft only. */
export function fhirPassportBundle(
  passport: Passport,
  patientLabel: string = 'Ovisphere user',
): FhirBundle {
  const entry: FhirBundle['entry'] = [
    {
      resource: {
        resourceType: 'Patient',
        id: 'ovisphere-user',
        name: [{ text: patientLabel.slice(0, 80) || 'Ovisphere user' }],
      },
    },
  ];
  const observation = (id: string, code: string, display: string, value: Record<string, unknown>) => {
    entry.push({
      resource: {
        resourceType: 'Observation',
        id,
        status: 'final',
        code: {
          coding: [
            code === '8665-2'
              ? { system: 'http://loinc.org', code, display }
              : { system: FHIR_SYSTEM, code, display },
          ],
        },
        subject: { reference: 'Patient/ovisphere-user' },
        effectiveDateTime: passport.generatedOn,
        ...value,
      },
    });
  };
  observation('period-starts', 'period-starts', 'Period starts logged', {
    valueInteger: passport.periodStarts,
  });
  if (passport.lastPeriodStart) {
    observation('last-period-start', '8665-2', 'Last menstrual period start date', {
      valueDateTime: passport.lastPeriodStart,
    });
  }
  if (passport.averageMood !== null) {
    observation('avg-mood-14d', 'avg-mood-14d', 'Average mood score over 14 days (1-4)', {
      valueQuantity: { value: passport.averageMood, unit: 'score' },
    });
  }
  observation('symptoms-logged', 'symptoms-logged', 'Days with symptoms logged', {
    valueInteger: passport.symptomsLogged,
  });
  return {
    resourceType: 'Bundle',
    type: 'collection',
    timestamp: `${passport.generatedOn}T00:00:00.000Z`,
    meta: {
      tag: [
        {
          system: 'https://ovisphere.app/fhir/Tags',
          code: 'draft-not-medically-reviewed',
          display: 'Draft summary from Ovisphere. Not medically reviewed.',
        },
      ],
    },
    entry,
  };
}
