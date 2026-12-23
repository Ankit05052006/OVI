import { describe, expect, it } from 'vitest';

import { MYTH_ITEMS, QUIZ_QUESTIONS } from '../src/features/games/content';
import { PROVERB_QUESTIONS, SPICE_QUESTIONS, WORD_QUESTIONS } from '../src/features/games/content-extra';
import {
  ALPONA_SIZE,
  alponaTargets,
  buildMemoryDeck,
  findGame,
  formatClock,
  gamesForLifeStage,
  paintAlpona,
  pickDailyQuestions,
  pickGameOfTheDay,
  scoreQuiz,
} from '../src/features/games/framework';
import {
  advanceSet,
  createGameProgress,
  sanitizeGameProgress,
  setNumberFor,
} from '../src/features/games/progress';

describe('games framework', () => {
  it('shows games that fit the life stage and hides others', () => {
    const senior = gamesForLifeStage(['senior']).map((g) => g.id);
    expect(senior).toContain('memory-match');
    expect(senior).toContain('daily-quiz');
    expect(senior).not.toContain('focus-sprint');
    expect(gamesForLifeStage([])).toHaveLength(9);
    expect(findGame('alpona')?.lifeStages).toContain('homemaker');
  });

  it('does not gate a game away from a girl who can use it safely', () => {
    expect(findGame('myth-buster')?.lifeStages).toContain('girl');
  });

  it('gives kind scores and at least one star', () => {
    const perfect = scoreQuiz(3, 3);
    expect(perfect.stars).toBe(3);
    expect(perfect.messageKey).toBe('games.wellDone');
    expect(perfect.gardenPoints).toBe(2);
    const none = scoreQuiz(0, 3);
    expect(none.stars).toBe(1);
    expect(none.messageKey).toBe('games.thanksForPlaying');
    expect(scoreQuiz(2, 3).stars).toBe(2);
  });

  it('picks the same daily questions for the same date', () => {
    const a = pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-19', 3);
    const b = pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-19', 3);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(a).toHaveLength(3);
    expect(new Set(a.map((q) => q.id)).size).toBe(3);
  });

  it('mirrors one alpona tap across all four sides', () => {
    expect(alponaTargets(0, 7, true)).toEqual([0, 6, 42, 48]);
    expect(alponaTargets(0, 7, false)).toEqual([0]);
    expect(alponaTargets(24, 7, true)).toEqual([24]);
    expect(alponaTargets(24, 7, true)).toEqual([24]);
    expect(alponaTargets(999, 7, true)).toEqual([]);
    const empty = Array.from({ length: ALPONA_SIZE * ALPONA_SIZE }, () => 0);
    const painted = paintAlpona(empty, 2, 3);
    expect(painted[2]).toBe(3);
    expect(painted[4]).toBe(3);
    expect(painted[44]).toBe(3);
    expect(painted[46]).toBe(3);
    expect(painted.filter((v) => v !== 0)).toHaveLength(4);
    const erased = paintAlpona(painted, 2, 0);
    expect(erased.filter((v) => v !== 0)).toHaveLength(0);
    expect(empty.filter((v) => v !== 0)).toHaveLength(0);
  });

  it('builds a full pair deck and formats the timer', () => {
    const deck = buildMemoryDeck(['a', 'b', 'c'], () => 0.5);
    expect(deck).toHaveLength(6);
    expect(deck.filter((card) => card.pair === 0)).toHaveLength(2);
    expect(formatClock(1500)).toBe('25:00');
    expect(formatClock(65)).toBe('01:05');
  });

  it('has safe, original content in all three languages', () => {
    expect(QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(6);
    for (const q of QUIZ_QUESTIONS) {
      expect(q.options.length).toBe(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(3);
      expect(q.question.bn.length).toBeGreaterThan(0);
      expect(q.question.hi.length).toBeGreaterThan(0);
    }
    const truths = MYTH_ITEMS.map((m) => m.truth);
    expect(truths).toContain('myth');
    expect(truths).toContain('fact');
    for (const myth of MYTH_ITEMS) expect(myth.why.bn.length).toBeGreaterThan(0);
  });

  it('gives a new set after each set and new questions each day', () => {
    const ids = (list: ReadonlyArray<{ id: string }>) => list.map((item) => item.id);
    const first = pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-23', 3, 0);
    const second = pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-23', 3, 1);
    expect(ids(first)).not.toEqual(ids(second));
    expect(first.filter((q) => ids(second).includes(q.id))).toEqual([]);
    // The same day and set number always give the same set.
    expect(ids(pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-23', 3, 2))).toEqual(
      ids(pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-23', 3, 2)),
    );
    // Four sets of 3 use the whole 12-question pool without a repeat.
    const seen = new Set<string>();
    for (let set = 0; set < 4; set += 1) {
      for (const q of pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-23', 3, set)) seen.add(q.id);
    }
    expect(seen.size).toBe(QUIZ_QUESTIONS.length);
    // After the whole pool is used, a fresh shuffle starts.
    expect(ids(pickDailyQuestions(QUIZ_QUESTIONS, '2026-12-23', 3, 4))).not.toEqual(ids(first));

    // Every quiz game opens with a different set on each of the next days.
    const days = ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'];
    const pools: ReadonlyArray<{ pool: ReadonlyArray<{ id: string }>; count: number }> = [
      { pool: QUIZ_QUESTIONS, count: 3 },
      { pool: MYTH_ITEMS, count: 5 },
      { pool: WORD_QUESTIONS, count: 5 },
      { pool: PROVERB_QUESTIONS, count: 5 },
      { pool: SPICE_QUESTIONS, count: 5 },
    ];
    for (const { pool, count } of pools) {
      for (let day = 1; day < days.length; day += 1) {
        expect(ids(pickDailyQuestions(pool, days[day], count, 0))).not.toEqual(
          ids(pickDailyQuestions(pool, days[day - 1], count, 0)),
        );
      }
    }
  });

  it('has at least 12 questions in every quiz pool', () => {
    for (const pool of [QUIZ_QUESTIONS, MYTH_ITEMS, WORD_QUESTIONS, PROVERB_QUESTIONS, SPICE_QUESTIONS]) {
      expect(pool.length).toBeGreaterThanOrEqual(12);
      expect(new Set(pool.map((item) => item.id)).size).toBe(pool.length);
    }
  });

  it('remembers the set number for today only', () => {
    const start = createGameProgress('2026-12-23');
    expect(setNumberFor(start, 'daily-quiz')).toBe(0);
    const next = advanceSet(start, 'daily-quiz');
    expect(setNumberFor(next, 'daily-quiz')).toBe(1);
    expect(setNumberFor(next, 'myth-buster')).toBe(0);
    expect(sanitizeGameProgress(next, '2026-12-23').sets).toEqual({ 'daily-quiz': 1 });
    // A new day starts from set 0.
    expect(sanitizeGameProgress(next, '2026-12-24').sets).toEqual({});
    // Bad stored data is dropped.
    expect(
      sanitizeGameProgress({ date: '2026-12-23', sets: { 'daily-quiz': -2, bad: 'x', ok: 2 } }, '2026-12-23').sets,
    ).toEqual({ ok: 2 });
    expect(sanitizeGameProgress(null, '2026-12-23').sets).toEqual({});
  });

  it('picks one game of the day from the list the player can see', () => {
    const games = gamesForLifeStage([]);
    const pick = pickGameOfTheDay(games, '2026-12-23');
    expect(pick).toBeDefined();
    expect(games.map((game) => game.id)).toContain(pick?.id);
    expect(pickGameOfTheDay(games, '2026-12-23')?.id).toBe(pick?.id);
    const seen = new Set<string>();
    for (let day = 1; day <= 10; day += 1) {
      const daily = pickGameOfTheDay(games, `2026-12-${String(day).padStart(2, '0')}`);
      expect(daily).toBeDefined();
      seen.add(daily?.id ?? '');
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(pickGameOfTheDay([], '2026-12-23')).toBeUndefined();
  });
});
