// Wellness Garden logic. No wilting and no punishment. Rest days earn rest blooms.

export type GardenAction = 'checkin' | 'water' | 'stretch' | 'game' | 'recipe' | 'learn' | 'rest';

export type GardenState = {
  version: 1;
  points: number;
  actions: Record<GardenAction, number>;
  // Keys like "water:2026-12-19" so each action rewards at most once a day.
  collected: string[];
  unlocked: string[];
  restBlooms: number;
  // Water glasses per day, kept for the last 14 days.
  water: Record<string, number>;
};

export type PlantDef = { id: string; at: number; nameKey: string };

export const PLANTS: ReadonlyArray<PlantDef> = [
  { id: 'sprout', at: 2, nameKey: 'garden.plant.sprout' },
  { id: 'marigold', at: 6, nameKey: 'garden.plant.marigold' },
  { id: 'tulsi', at: 12, nameKey: 'garden.plant.tulsi' },
  { id: 'mango', at: 22, nameKey: 'garden.plant.mango' },
  { id: 'banyan', at: 36, nameKey: 'garden.plant.banyan' },
];

export const ACTION_POINTS: Readonly<Record<GardenAction, number>> = {
  checkin: 2,
  water: 1,
  stretch: 1,
  game: 2,
  recipe: 3,
  learn: 2,
  rest: 2,
};

const EMPTY_ACTIONS: Record<GardenAction, number> = {
  checkin: 0,
  water: 0,
  stretch: 0,
  game: 0,
  recipe: 0,
  learn: 0,
  rest: 0,
};

export function createDefaultGarden(): GardenState {
  return {
    version: 1,
    points: 0,
    actions: { ...EMPTY_ACTIONS },
    collected: [],
    unlocked: [],
    restBlooms: 0,
    water: {},
  };
}

export function collectedKey(action: GardenAction, dateISO: string): string {
  return `${action}:${dateISO}`;
}

export function hasCollected(state: GardenState, action: GardenAction, dateISO: string): boolean {
  return state.collected.includes(collectedKey(action, dateISO));
}

export type ActionReward = {
  state: GardenState;
  awarded: number;
  unlockedPlant: PlantDef | null;
};

export function recordGardenAction(
  state: GardenState,
  action: GardenAction,
  dateISO: string,
): ActionReward {
  const key = collectedKey(action, dateISO);
  if (state.collected.includes(key)) return { state, awarded: 0, unlockedPlant: null };

  const points = state.points + ACTION_POINTS[action];
  const collected = [...state.collected, key];
  const unlocked = [...state.unlocked];
  let unlockedPlant: PlantDef | null = null;
  // Plants unlock through use (number of rewarded days and actions).
  const rewardCount = collected.length;
  for (const plant of PLANTS) {
    if (rewardCount >= plant.at && !unlocked.includes(plant.id)) {
      unlocked.push(plant.id);
      if (!unlockedPlant) unlockedPlant = plant;
    }
  }
  return {
    state: {
      ...state,
      points,
      actions: { ...state.actions, [action]: state.actions[action] + 1 },
      collected,
      unlocked,
      restBlooms: state.restBlooms + (action === 'rest' ? 1 : 0),
    },
    awarded: ACTION_POINTS[action],
    unlockedPlant,
  };
}

/** Add one glass of water for the day. The first glass gives garden points. */
export function logWaterGlass(state: GardenState, dateISO: string): ActionReward {
  const reward = recordGardenAction(state, 'water', dateISO);
  const glassCount = Math.min(8, (reward.state.water[dateISO] ?? 0) + 1);
  const water: Record<string, number> = {};
  const days = Object.keys(reward.state.water).sort().slice(-14);
  for (const day of days) water[day] = reward.state.water[day];
  if (!days.includes(dateISO) && Object.keys(water).length >= 14) {
    delete water[Object.keys(water).sort()[0]];
  }
  water[dateISO] = glassCount;
  return { ...reward, state: { ...reward.state, water } };
}

export function nextPlant(state: GardenState): { plant: PlantDef; remaining: number } | null {
  for (const plant of PLANTS) {
    if (!state.unlocked.includes(plant.id)) {
      return { plant, remaining: Math.max(0, plant.at - state.collected.length) };
    }
  }
  return null;
}

/** Keep only safe, known values from stored garden data. */
export function sanitizeGarden(value: unknown): GardenState {
  const base = createDefaultGarden();
  if (!value || typeof value !== 'object') return base;
  const raw = value as Record<string, unknown>;
  const actions = { ...EMPTY_ACTIONS };
  if (raw.actions && typeof raw.actions === 'object') {
    for (const key of Object.keys(actions) as GardenAction[]) {
      const count = (raw.actions as Record<string, unknown>)[key];
      if (typeof count === 'number' && Number.isFinite(count) && count >= 0) actions[key] = Math.floor(count);
    }
  }
  const collected = Array.isArray(raw.collected)
    ? raw.collected.filter((item): item is string => typeof item === 'string').slice(-2000)
    : [];
  const unlocked = Array.isArray(raw.unlocked)
    ? PLANTS.map((p) => p.id).filter((id) => (raw.unlocked as unknown[]).includes(id))
    : [];
  const restBlooms =
    typeof raw.restBlooms === 'number' && raw.restBlooms >= 0 ? Math.floor(raw.restBlooms) : 0;
  const points = typeof raw.points === 'number' && raw.points >= 0 ? Math.floor(raw.points) : 0;
  const water: Record<string, number> = {};
  if (raw.water && typeof raw.water === 'object') {
    for (const day of Object.keys(raw.water).sort().slice(-14)) {
      const count = (raw.water as Record<string, unknown>)[day];
      if (typeof count === 'number' && count >= 0 && count <= 8) water[day] = Math.floor(count);
    }
  }
  return { version: 1, points, actions, collected, unlocked, restBlooms, water };
}
