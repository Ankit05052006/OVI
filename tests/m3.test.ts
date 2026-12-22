import { describe, expect, it } from 'vitest';

import { MYTH_ITEMS, QUIZ_QUESTIONS } from '../src/features/games/content';
import {
  ALPONA_SIZE,
  alponaTargets,
  buildMemoryDeck,
  findGame,
  formatClock,
  gamesForLifeStage,
  paintAlpona,
  pickDailyQuestions,
  scoreQuiz,
} from '../src/features/games/framework';

describe('games framework', () => {
  it('shows games that fit the life stage and hides others', () => {
    const senior = gamesForLifeStage(['senior']).map((g) => g.id);
    expect(senior).toContain('memory-match');
    expect(senior).toContain('daily-quiz');
    expect(senior).not.toContain('focus-sprint');
    expect(gamesForLifeStage([])).toHaveLength(7);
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
});
