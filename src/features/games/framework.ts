import type { LifeStage } from '@/lib/settings';

export type GameId =
  | 'daily-quiz'
  | 'myth-buster'
  | 'alpona'
  | 'memory-match'
  | 'focus-sprint'
  | 'word-play'
  | 'proverb'
  | 'thali-builder'
  | 'name-spice';

export type GameDef = {
  id: GameId;
  titleKey: string;
  bodyKey: string;
  lifeStages: ReadonlyArray<LifeStage>;
  minutes: string;
  testID: string;
};

export const ALL_LIFE_STAGES: ReadonlyArray<LifeStage> = [
  'girl',
  'woman',
  'homemaker',
  'mother',
  'midlife',
  'senior',
  'village',
];

export const GAMES: ReadonlyArray<GameDef> = [
  {
    id: 'daily-quiz',
    titleKey: 'games.dailyQuiz',
    bodyKey: 'games.dailyQuizBody',
    lifeStages: ALL_LIFE_STAGES,
    minutes: '3',
    testID: 'game-daily-quiz',
  },
  {
    id: 'myth-buster',
    titleKey: 'games.mythBuster',
    bodyKey: 'games.mythBusterBody',
    lifeStages: ['girl', 'woman', 'homemaker', 'mother', 'midlife'],
    minutes: '2',
    testID: 'game-myth-buster',
  },
  {
    id: 'focus-sprint',
    titleKey: 'games.focusSprint',
    bodyKey: 'games.focusSprintBody',
    lifeStages: ['woman', 'mother'],
    minutes: '25',
    testID: 'game-focus-sprint',
  },
  {
    id: 'alpona',
    titleKey: 'games.alpona',
    bodyKey: 'games.alponaBody',
    lifeStages: ['girl', 'homemaker', 'mother', 'midlife', 'senior'],
    minutes: '5',
    testID: 'game-alpona',
  },
  {
    id: 'memory-match',
    titleKey: 'games.memoryMatch',
    bodyKey: 'games.memoryMatchBody',
    lifeStages: ['midlife', 'senior'],
    minutes: '3',
    testID: 'game-memory-match',
  },
  {
    id: 'word-play',
    titleKey: 'games.wordPlay',
    bodyKey: 'games.wordPlayBody',
    lifeStages: ['girl', 'woman', 'homemaker', 'mother'],
    minutes: '2',
    testID: 'game-word-play',
  },
  {
    id: 'proverb',
    titleKey: 'games.proverb',
    bodyKey: 'games.proverbBody',
    lifeStages: ['homemaker', 'midlife', 'senior'],
    minutes: '2',
    testID: 'game-proverb',
  },
  {
    id: 'thali-builder',
    titleKey: 'games.thali',
    bodyKey: 'games.thaliBody',
    lifeStages: ALL_LIFE_STAGES,
    minutes: '3',
    testID: 'game-thali-builder',
  },
  {
    id: 'name-spice',
    titleKey: 'games.spice',
    bodyKey: 'games.spiceBody',
    lifeStages: ALL_LIFE_STAGES,
    minutes: '2',
    testID: 'game-name-spice',
  },
];

/** Shows games that fit at least one selected life stage. No stage means all games. */
/** Low-literacy and village players can open every game: icons, big taps and audio help. */
export function gamesForLifeStage(stages: ReadonlyArray<LifeStage>): GameDef[] {
  if (stages.length === 0) return [...GAMES];
  return GAMES.filter((game) =>
    stages.some((stage) => stage === 'village' || game.lifeStages.includes(stage)),
  );
}

export function findGame(id: string): GameDef | undefined {
  return GAMES.find((game) => game.id === id);
}

export type QuizResult = {
  correct: number;
  total: number;
  gardenPoints: number;
  stars: 1 | 2 | 3;
  messageKey: 'games.wellDone' | 'games.goodTry' | 'games.thanksForPlaying';
};

/** Kind scoring: always at least 1 star and 2 garden points. No zero-shame screen. */
export function scoreQuiz(correct: number, total: number): QuizResult {
  const safeTotal = Math.max(1, total);
  const safeCorrect = Math.max(0, Math.min(correct, safeTotal));
  const stars = safeCorrect === safeTotal ? 3 : safeCorrect > 0 ? 2 : 1;
  const messageKey =
    safeCorrect === safeTotal
      ? 'games.wellDone'
      : safeCorrect > 0
        ? 'games.goodTry'
        : 'games.thanksForPlaying';
  return {
    correct: safeCorrect,
    total: safeTotal,
    gardenPoints: 2,
    stars,
    messageKey,
  };
}

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}

/** Small seeded random generator so a day and set number always give the same order. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(pool: ReadonlyArray<T>, seedText: string): T[] {
  const copy = [...pool];
  const rng = seededRandom(hashString(seedText) || 1);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * One set of questions. The same date and set number give the same set.
 * Each day starts a new shuffle, so new questions come each day. Each set
 * number moves through the day's pool without repeats; when the pool is used
 * up, a fresh shuffle starts.
 */
export function pickDailyQuestions<T>(
  pool: ReadonlyArray<T>,
  dateISO: string,
  count = 3,
  setNumber = 0,
): T[] {
  if (pool.length === 0) return [];
  const size = Math.max(1, Math.min(count, pool.length));
  const setsPerCycle = Math.max(1, Math.floor(pool.length / size));
  const safeSet = Math.max(0, Math.floor(setNumber));
  const cycle = Math.floor(safeSet / setsPerCycle);
  const within = safeSet % setsPerCycle;
  const order = seededShuffle(pool, `${dateISO}#${cycle}`);
  // Move the start by one set each day so the next day never opens with the
  // same block, even when the shuffle order happens to look alike.
  const parsed = Date.parse(`${dateISO}T00:00:00Z`);
  const dayNumber = Number.isFinite(parsed) ? Math.floor(parsed / 86_400_000) : 0;
  const start = (((dayNumber * size) % pool.length) + pool.length) % pool.length;
  const picked: T[] = [];
  for (let i = 0; i < size; i += 1) picked.push(order[(start + within * size + i) % pool.length]);
  return picked;
}

export type MemoryCard = { id: string; icon: string; pair: number; matched: boolean };

/** Build a shuffled deck. Pass a deterministic rng in tests. */
export function buildMemoryDeck(icons: ReadonlyArray<string>, rng: () => number = Math.random): MemoryCard[] {
  const cards: MemoryCard[] = [];
  icons.forEach((icon, pair) => {
    cards.push({ id: `${pair}-a`, icon, pair, matched: false });
    cards.push({ id: `${pair}-b`, icon, pair, matched: false });
  });
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const ALPONA_SIZE = 7;

export type AlponaOptions = { mirror?: boolean; size?: number };

/** Cell indices changed by one tap. With mirror on, the tap blooms across all four sides. */
export function alponaTargets(index: number, size = ALPONA_SIZE, mirror = true): number[] {
  const total = size * size;
  if (!Number.isInteger(index) || index < 0 || index >= total) return [];
  if (!mirror) return [index];
  const row = Math.floor(index / size);
  const col = index % size;
  const mirrored = new Set<number>([
    row * size + col,
    row * size + (size - 1 - col),
    (size - 1 - row) * size + col,
    (size - 1 - row) * size + (size - 1 - col),
  ]);
  return [...mirrored].sort((a, b) => a - b);
}

/** Paint one cell (and its mirror cells). Colour 0 erases a cell back to empty. */
export function paintAlpona(
  cells: ReadonlyArray<number>,
  index: number,
  color: number,
  options: AlponaOptions = {},
): number[] {
  const size = options.size ?? ALPONA_SIZE;
  const next = [...cells];
  for (const target of alponaTargets(index, size, options.mirror ?? true)) {
    if (target < next.length) next[target] = color;
  }
  return next;
}

export const THALI_GROUPS = ['grain', 'protein', 'veg', 'fruit'] as const;
export type ThaliGroup = (typeof THALI_GROUPS)[number];

export type ThaliResult = {
  stars: 1 | 2 | 3;
  covered: ThaliGroup[];
  missing: ThaliGroup[];
  messageKey: 'games.thaliGreat' | 'games.thaliGood' | 'games.thaliStart';
};

/** Kind plate scoring: any food choice is welcome, more food groups add stars. */
export function scoreThali(groups: ReadonlyArray<ThaliGroup>): ThaliResult {
  const covered = THALI_GROUPS.filter((group) => groups.includes(group));
  const missing = THALI_GROUPS.filter((group) => !groups.includes(group));
  const stars = covered.length >= 3 ? 3 : covered.length === 2 ? 2 : 1;
  const messageKey =
    stars === 3 ? 'games.thaliGreat' : stars === 2 ? 'games.thaliGood' : 'games.thaliStart';
  return { stars, covered, missing, messageKey };
}
