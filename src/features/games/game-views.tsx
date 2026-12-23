import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ListenButton } from '@/components/listen-button';
import { useT } from '@/i18n/use-t';
import { useGarden } from '@/state/garden';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { MYTH_ITEMS, QUIZ_QUESTIONS, type QuizQuestion } from './content';
import { THALI_ITEMS } from './content-extra';
import {
  ALPONA_SIZE,
  buildMemoryDeck,
  formatClock,
  paintAlpona,
  pickDailyQuestions,
  scoreQuiz,
  scoreThali,
  THALI_GROUPS,
  type MemoryCard,
  type ThaliGroup,
} from './framework';
import { useGameSet } from './use-game-set';

type GameProps = { todayISO: string; onExit: () => void };

function useGameReward(todayISO: string) {
  const t = useT();
  const { addAction } = useGarden();
  const [message, setMessage] = useState<string | null>(null);
  const award = () => {
    const result = addAction('game', todayISO);
    setMessage(result.awarded > 0 ? t('games.gardenReward', { count: result.awarded }) : null);
  };
  return { message, award };
}

export function DailyQuiz({ todayISO, onExit }: GameProps) {
  const t = useT();
  const { language, colors } = useTheme();
  const { setNumber, nextSet } = useGameSet('daily-quiz', todayISO);
  const questions = useMemo(
    () => pickDailyQuestions(QUIZ_QUESTIONS, todayISO, 3, setNumber),
    [todayISO, setNumber],
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const reward = useGameReward(todayISO);
  const question = questions[index];

  const choose = (option: number) => {
    if (selected !== null) return;
    setSelected(option);
    if (option === question.answer) setCorrect((c) => c + 1);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      reward.award();
    } else {
      setIndex(index + 1);
      setSelected(null);
    }
  };

  if (done || !question) {
    const result = scoreQuiz(correct, questions.length);
    return (
      <Card style={styles.card} testID="quiz-result">
        <AppText variant="heading">{t(result.messageKey)}</AppText>
        <AppText variant="body" testID="quiz-score">
          {t('games.score', { correct: result.correct, total: questions.length })}
        </AppText>
        <AppText variant="body" color="primary">
          {'★'.repeat(result.stars)}
        </AppText>
        {reward.message ? (
          <AppText variant="small" color="textMuted">
            {reward.message}
          </AppText>
        ) : null}
        <AppButton
          testID="quiz-again"
          label={t('games.nextSet')}
          onPress={() => {
            nextSet();
            setIndex(0);
            setSelected(null);
            setCorrect(0);
            setDone(false);
          }}
        />
        <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
      </Card>
    );
  }

  return (
    <Card style={styles.card} testID="daily-quiz">
      <AppText variant="smallStrong" color="primary">
        {t('games.question', { current: index + 1, total: questions.length })}
      </AppText>
      <AppText variant="heading" testID="quiz-question">
        {question.question[language]}
      </AppText>
      <ListenButton
        testID="quiz-listen"
        text={`${question.question[language]}. ${question.options.map((option) => option[language]).join('. ')}`}
      />
      {question.options.map((option, i) => {
        const isAnswer = i === question.answer;
        const chosen = selected === i;
        const background =
          selected === null
            ? colors.surfaceAlt
            : isAnswer
              ? colors.accentSoft
              : chosen
                ? colors.primarySoft
                : colors.surfaceAlt;
        return (
          <Pressable
            key={i}
            testID={`quiz-option-${i}`}
            accessibilityRole="button"
            accessibilityLabel={option[language]}
            onPress={() => choose(i)}
            style={[styles.option, { backgroundColor: background, borderColor: colors.border }]}>
            <AppText variant="body">{option[language]}</AppText>
          </Pressable>
        );
      })}
      {selected !== null ? (
        <>
          <AppText variant="body" color="textMuted" testID="quiz-why">
            {question.why[language]}
          </AppText>
          <AppButton testID="quiz-next" label={index + 1 >= questions.length ? t('games.finish') : t('games.next')} onPress={next} />
        </>
      ) : null}
    </Card>
  );
}

export function PoolQuiz({
  pool,
  todayISO,
  onExit,
  testID = 'pool-quiz',
}: GameProps & { pool: ReadonlyArray<QuizQuestion>; testID?: string }) {
  const t = useT();
  const { language, colors } = useTheme();
  const { setNumber, nextSet } = useGameSet(testID, todayISO);
  const questions = useMemo(
    () => pickDailyQuestions(pool, todayISO, 5, setNumber),
    [pool, todayISO, setNumber],
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const reward = useGameReward(todayISO);
  const question = questions[index];

  if (done || !question) {
    const result = scoreQuiz(correct, questions.length);
    return (
      <Card style={styles.card} testID={`${testID}-result`}>
        <AppText variant="heading">{t(result.messageKey)}</AppText>
        <AppText variant="body">
          {t('games.score', { correct: result.correct, total: questions.length })}
        </AppText>
        <AppText variant="body" color="primary">
          {'★'.repeat(result.stars)}
        </AppText>
        {reward.message ? (
          <AppText variant="small" color="textMuted">
            {reward.message}
          </AppText>
        ) : null}
        <AppButton
          label={t('games.nextSet')}
          onPress={() => {
            nextSet();
            setIndex(0);
            setSelected(null);
            setCorrect(0);
            setDone(false);
          }}
        />
        <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
      </Card>
    );
  }

  const choose = (option: number) => {
    if (selected !== null) return;
    setSelected(option);
    if (option === question.answer) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      reward.award();
    } else {
      setIndex(index + 1);
      setSelected(null);
    }
  };

  return (
    <Card style={styles.card} testID={testID}>
      <AppText variant="smallStrong" color="primary">
        {t('games.question', { current: index + 1, total: questions.length })}
      </AppText>
      <AppText variant="heading" testID={`${testID}-question`}>
        {question.question[language]}
      </AppText>
      <ListenButton
        testID={`${testID}-listen`}
        text={`${question.question[language]}. ${question.options.map((option) => option[language]).join('. ')}`}
      />
      {question.options.map((option, i) => {
        const isAnswer = i === question.answer;
        const background =
          selected === null
            ? colors.surfaceAlt
            : isAnswer
              ? colors.accentSoft
              : selected === i
                ? colors.primarySoft
                : colors.surfaceAlt;
        return (
          <Pressable
            key={i}
            testID={`${testID}-option-${i}`}
            accessibilityRole="button"
            accessibilityLabel={option[language]}
            onPress={() => choose(i)}
            style={[styles.option, { backgroundColor: background, borderColor: colors.border }]}>
            <AppText variant="body">{option[language]}</AppText>
          </Pressable>
        );
      })}
      {selected !== null ? (
        <>
          <AppText variant="body" color="textMuted">
            {question.why[language]}
          </AppText>
          <AppButton testID={`${testID}-next`} label={index + 1 >= questions.length ? t('games.finish') : t('games.next')} onPress={next} />
        </>
      ) : null}
    </Card>
  );
}

export function MythBuster({ todayISO, onExit }: GameProps) {
  const t = useT();
  const { language, colors } = useTheme();
  const { setNumber, nextSet } = useGameSet('myth-buster', todayISO);
  const questions = useMemo(
    () => pickDailyQuestions(MYTH_ITEMS, todayISO, 5, setNumber),
    [todayISO, setNumber],
  );
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<'myth' | 'fact' | null>(null);
  const [done, setDone] = useState(false);
  const [right, setRight] = useState(0);
  const reward = useGameReward(todayISO);
  const item = questions[index];

  const pick = (value: 'myth' | 'fact') => {
    if (choice !== null) return;
    setChoice(value);
    if (value === item.truth) setRight((count) => count + 1);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setDone(true);
      reward.award();
    } else {
      setIndex(index + 1);
      setChoice(null);
    }
  };

  if (done || !item) {
    return (
      <Card style={styles.card} testID="myth-result">
        <AppText variant="heading">{t('games.wellDone')}</AppText>
        <AppText variant="body">
          {t('games.score', { correct: right, total: questions.length })}
        </AppText>
        {reward.message ? (
          <AppText variant="small" color="textMuted">
            {reward.message}
          </AppText>
        ) : null}
        <AppButton
          label={t('games.nextSet')}
          onPress={() => {
            nextSet();
            setIndex(0);
            setChoice(null);
            setRight(0);
            setDone(false);
          }}
        />
        <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
      </Card>
    );
  }

  return (
    <Card style={styles.card} testID="myth-buster">
      <AppText variant="smallStrong" color="primary">
        {t('games.question', { current: index + 1, total: questions.length })}
      </AppText>
      <AppText variant="heading" testID="myth-statement">
        {item.statement[language]}
      </AppText>
      <ListenButton testID="myth-listen" text={item.statement[language]} />
      <View style={styles.row}>
        <AppButton
          testID="myth-choice-myth"
          label={t('games.myth')}
          variant={choice === 'myth' ? 'primary' : 'secondary'}
          onPress={() => pick('myth')}
        />
        <AppButton
          testID="myth-choice-fact"
          label={t('games.fact')}
          variant={choice === 'fact' ? 'primary' : 'secondary'}
          onPress={() => pick('fact')}
        />
      </View>
      {choice !== null ? (
        <>
          <AppText variant="body" color={choice === item.truth ? 'primary' : 'textMuted'} testID="myth-why">
            {item.why[language]}
          </AppText>
          <AppButton testID="myth-next" label={index + 1 >= questions.length ? t('games.finish') : t('games.next')} onPress={next} />
        </>
      ) : null}
      <AppText variant="small" color="textMuted">
        {t('games.communityDraft')}
      </AppText>
    </Card>
  );
}

const ALPONA_COLORS = ['', '#8C2F55', '#D9485F', '#E08A1E', '#1E8A70', '#3F6BD9', '#7A4FC4'];
const ALPONA_TOTAL = ALPONA_SIZE * ALPONA_SIZE;

function emptyAlpona(): number[] {
  return Array.from({ length: ALPONA_TOTAL }, () => 0);
}

function restoreAlpona(input: unknown): number[] | null {
  if (!input || typeof input !== 'object') return null;
  const raw = (input as { cells?: unknown }).cells;
  if (!Array.isArray(raw)) return null;
  return Array.from({ length: ALPONA_TOTAL }, (_, i) => {
    const value = raw[i];
    return typeof value === 'number' && value >= 0 && value < ALPONA_COLORS.length ? value : 0;
  });
}

export function Alpona({ onExit }: GameProps) {
  const t = useT();
  const { colors } = useTheme();
  const [cells, setCells] = useState<number[]>(emptyAlpona);
  const [color, setColor] = useState(1);
  const [mirror, setMirror] = useState(true);
  const [history, setHistory] = useState<number[][]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    import('@/lib/secure-store')
      .then(({ secureGetJson }) => secureGetJson<{ cells?: number[] }>('ovisphere.alpona.v1'))
      .then((stored) => {
        const restored = restoreAlpona(stored);
        if (active && restored) setCells(restored);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const tap = (index: number) => {
    setSaved(false);
    setHistory((prev) => [...prev.slice(-29), cells]);
    setCells(paintAlpona(cells, index, color, { mirror, size: ALPONA_SIZE }));
  };

  const undo = () => {
    if (history.length === 0) return;
    setSaved(false);
    setCells(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const clear = () => {
    setSaved(false);
    setHistory((prev) => [...prev.slice(-29), cells]);
    setCells(emptyAlpona());
  };

  const save = async () => {
    try {
      const { secureSetJson } = await import('@/lib/secure-store');
      await secureSetJson('ovisphere.alpona.v1', { cells, savedAt: new Date().toISOString() });
    } catch {
      // Saving is a quiet extra; keep the pattern on screen even if storage fails.
    }
    setSaved(true);
  };

  const painted = cells.filter((value) => value !== 0).length;

  return (
    <Card style={styles.card} testID="alpona-game">
      <AppText variant="body" color="textMuted">
        {t('games.alponaHint')}
      </AppText>
      <AppText variant="smallStrong" color="primary">
        {t('games.alponaColors')}
      </AppText>
      <View style={styles.row} accessibilityRole="radiogroup">
        {ALPONA_COLORS.map((swatch, i) => {
          const selected = color === i;
          return (
            <Pressable
              key={i}
              testID={`alpona-color-${i}`}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={i === 0 ? t('games.alponaErase') : `${t('games.alponaColors')} ${i}`}
              onPress={() => {
                setColor(i);
                setSaved(false);
              }}
              style={[
                styles.alponaSwatch,
                {
                  backgroundColor: i === 0 ? colors.surfaceAlt : swatch,
                  borderColor: selected ? colors.text : colors.border,
                  borderWidth: selected ? 3 : 1.5,
                },
              ]}>
              {i === 0 ? (
                <AppText variant="smallStrong" color="textMuted">
                  ×
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.alponaGrid}>
        {cells.map((value, index) => (
          <Pressable
            key={index}
            testID={`alpona-cell-${index}`}
            accessibilityRole="button"
            accessibilityLabel={`${t('games.alpona')} ${index + 1}`}
            onPress={() => tap(index)}
            style={({ pressed }) => [
              styles.alponaCell,
              {
                backgroundColor: value === 0 ? colors.surfaceAlt : ALPONA_COLORS[value],
                borderColor: pressed ? colors.primary : colors.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          />
        ))}
      </View>
      <AppText variant="small" color="textMuted" center testID="alpona-painted">
        {t('games.alponaPainted', { count: painted, total: ALPONA_TOTAL })}
      </AppText>
      <View style={styles.row}>
        <AppButton
          testID="alpona-mirror"
          label={mirror ? t('games.alponaMirrorOn') : t('games.alponaMirrorOff')}
          variant={mirror ? 'primary' : 'secondary'}
          onPress={() => {
            setMirror((m) => !m);
            setSaved(false);
          }}
        />
        <AppButton
          testID="alpona-undo"
          label={t('games.alponaUndo')}
          variant="secondary"
          disabled={history.length === 0}
          onPress={undo}
        />
      </View>
      <View style={styles.row}>
        <AppButton testID="alpona-clear" label={t('games.alponaClear')} variant="secondary" onPress={clear} />
        <AppButton testID="alpona-save" label={t('games.alponaSave')} onPress={() => void save()} />
      </View>
      {saved ? (
        <AppText variant="smallStrong" color="primary" testID="alpona-saved">
          {t('games.alponaSaved')}
        </AppText>
      ) : null}
      <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
    </Card>
  );
}

const MEMORY_ICON_POOL = ['🌸', '🥭', '🪔', '🌙', '🐟', '🌿', '🪷', '🍋', '🦋', '🥥', '🌾', '🫖'];
const MEMORY_PAIRS = 6;

export function MemoryMatch({ todayISO, onExit }: GameProps) {
  const { setNumber, nextSet } = useGameSet('memory-match', todayISO);
  // A new key for each set gives a fresh board with the day's new pairs.
  return (
    <MemoryBoard
      key={`${todayISO}-${setNumber}`}
      todayISO={todayISO}
      onExit={onExit}
      setNumber={setNumber}
      onNext={nextSet}
    />
  );
}

function MemoryBoard({
  todayISO,
  onExit,
  setNumber,
  onNext,
}: GameProps & { setNumber: number; onNext: () => void }) {
  const t = useT();
  const { colors, easyMode } = useTheme();
  const icons = useMemo(
    () => pickDailyQuestions(MEMORY_ICON_POOL, todayISO, MEMORY_PAIRS, setNumber),
    [todayISO, setNumber],
  );
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildMemoryDeck(icons));
  const [open, setOpen] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [pairs, setPairs] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reward = useGameReward(todayISO);
  const totalPairs = icons.length;
  const done = pairs === totalPairs && totalPairs > 0;

  useEffect(() => {
    if (done) reward.award();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const flip = (card: MemoryCard) => {
    if (done || card.matched || open.includes(card.id) || open.length >= 2) return;
    const nextOpen = [...open, card.id];
    setOpen(nextOpen);
    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const first = deck.find((c) => c.id === nextOpen[0]);
      if (first && first.pair === card.pair) {
        setDeck((prev) => prev.map((c) => (c.pair === card.pair ? { ...c, matched: true } : c)));
        setPairs((p) => p + 1);
        setOpen([]);
      } else {
        timerRef.current = setTimeout(() => setOpen([]), 700);
      }
    }
  };

  const restart = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    onNext();
  };

  return (
    <Card style={styles.card} testID="memory-game">
      <AppText variant="smallStrong" color="primary" testID="memory-progress">
        {t('games.memoryMoves', { count: moves, pairs, total: totalPairs })}
      </AppText>
      <View style={styles.memoryGrid}>
        {deck.map((card, index) => {
          const shown = card.matched || open.includes(card.id);
          return (
            <Pressable
              key={card.id}
              testID={`memory-card-${index}`}
              accessibilityRole="button"
              accessibilityLabel={shown ? card.icon : t('games.memoryHidden')}
              onPress={() => flip(card)}
              style={[
                styles.memoryCard,
                {
                  backgroundColor: card.matched ? colors.accentSoft : colors.surfaceAlt,
                  borderColor: colors.border,
                  minHeight: easyMode ? 96 : 78,
                },
              ]}>
              <AppText variant="title">{shown ? card.icon : '?'}</AppText>
            </Pressable>
          );
        })}
      </View>
      {done ? (
        <>
          <AppText variant="bodyStrong" color="primary" testID="memory-done">
            {t('games.memoryDone')}
          </AppText>
          {reward.message ? (
            <AppText variant="small" color="textMuted">
              {reward.message}
            </AppText>
          ) : null}
          <AppButton testID="memory-again" label={t('games.nextSet')} onPress={restart} />
        </>
      ) : null}
      <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
    </Card>
  );
}

const FOCUS_SECONDS = 25 * 60;

export function FocusSprint({ todayISO, onExit }: GameProps) {
  const t = useT();
  const [left, setLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [onBreak, setOnBreak] = useState(false);
  const reward = useGameReward(todayISO);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  if (onBreak) {
    return (
      <Card style={styles.card} testID="focus-break">
        <AppText variant="heading">{t('games.breakTitle')}</AppText>
        <AppText variant="body" color="textMuted">
          {t('games.breakBody')}
        </AppText>
        {reward.message ? (
          <AppText variant="small" color="textMuted">
            {reward.message}
          </AppText>
        ) : null}
        <AppButton label={t('games.backToGames')} onPress={onExit} />
      </Card>
    );
  }

  return (
    <Card style={styles.card} testID="focus-sprint">
      <AppText variant="title" center testID="focus-clock">
        {formatClock(left)}
      </AppText>
      <AppText variant="body" color="textMuted" center>
        {t('games.focusSprintBody')}
      </AppText>
      <View style={styles.row}>
        <AppButton
          testID="focus-toggle"
          label={running ? t('games.pause') : t('games.start')}
          onPress={() => setRunning((r) => !r)}
        />
        <AppButton
          testID="focus-reset"
          label={t('games.reset')}
          variant="secondary"
          onPress={() => {
            setRunning(false);
            setLeft(FOCUS_SECONDS);
          }}
        />
      </View>
      <AppButton
        testID="focus-done"
        label={t('games.finish')}
        variant="ghost"
        onPress={() => {
          setRunning(false);
          setOnBreak(true);
          reward.award();
        }}
      />
      <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
    </Card>
  );
}

export const gameViewStyles = StyleSheet.create({
  card: { gap: spacing.sm, marginTop: spacing.md, padding: spacing.lg },
  option: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  alponaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
    maxWidth: ALPONA_SIZE * 42 + (ALPONA_SIZE - 1) * 6,
    alignSelf: 'center',
  },
  alponaCell: { width: 42, height: 42, borderWidth: 1.5, borderRadius: 21 },
  alponaSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  memoryCard: {
    width: '30%',
    minWidth: 78,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: radius.md,
  },
});

export function ThaliBuilder({ todayISO, onExit }: GameProps) {
  const t = useT();
  const { language, colors } = useTheme();
  // The same foods in a new order each day.
  const items = useMemo(
    () => pickDailyQuestions(THALI_ITEMS, todayISO, THALI_ITEMS.length),
    [todayISO],
  );
  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof scoreThali> | null>(null);
  const reward = useGameReward(todayISO);

  const groups = picked
    .map((id) => THALI_ITEMS.find((item) => item.id === id)?.group)
    .filter((group): group is ThaliGroup => Boolean(group));

  const toggle = (id: string) => {
    setResult(null);
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };

  const check = () => {
    setResult(scoreThali(groups));
    reward.award();
  };

  return (
    <Card style={styles.card} testID="thali-builder">
      <AppText variant="small" color="textMuted">
        {t('games.thaliHint')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {items.map((item) => {
          const on = picked.includes(item.id);
          return (
            <Pressable
              key={item.id}
              testID={`thali-item-${item.id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={item.label[language]}
              onPress={() => toggle(item.id)}
              style={{
                width: '31%',
                alignItems: 'center',
                paddingVertical: 10,
                paddingHorizontal: 4,
                borderRadius: radius.md,
                borderWidth: 2,
                minHeight: 76,
                justifyContent: 'center',
                backgroundColor: on ? colors.accentSoft : colors.surfaceAlt,
                borderColor: on ? colors.primary : colors.border,
              }}>
              <AppText variant="heading">{item.icon}</AppText>
              <AppText variant="small" style={{ textAlign: 'center' }}>
                {item.label[language]}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="smallStrong" color="primary" testID="thali-covered">
        {t('games.thaliCovered')}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {THALI_GROUPS.map((group) => {
          const on = groups.includes(group);
          return (
            <View
              key={group}
              style={{
                paddingVertical: 4,
                paddingHorizontal: 10,
                borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: on ? colors.accentSoft : colors.surfaceAlt,
              }}>
              <AppText variant="small" color={on ? 'primary' : 'textMuted'}>
                {on ? '✓ ' : ''}
                {t(`games.thali${group.charAt(0).toUpperCase()}${group.slice(1)}` as 'games.thaliGrain')}
              </AppText>
            </View>
          );
        })}
      </View>
      <AppButton testID="thali-check" label={t('games.thaliCheck')} onPress={check} />
      {result ? (
        <View testID="thali-result" style={{ gap: 4 }}>
          <AppText variant="heading">{t(result.messageKey)}</AppText>
          <AppText variant="body" color="primary">
            {'★'.repeat(result.stars)}
          </AppText>
          {result.missing.length > 0 ? (
            <AppText variant="small" color="textMuted" testID="thali-missing">
              {t('games.thaliMissing')}:{' '}
              {result.missing
                .map((group) =>
                  t(`games.thali${group.charAt(0).toUpperCase()}${group.slice(1)}` as 'games.thaliGrain'),
                )
                .join(', ')}
            </AppText>
          ) : null}
          {reward.message ? (
            <AppText variant="small" color="textMuted">
              {reward.message}
            </AppText>
          ) : null}
        </View>
      ) : null}
      <AppButton
        testID="thali-reset"
        label={t('games.thaliReset')}
        variant="secondary"
        onPress={() => {
          setPicked([]);
          setResult(null);
        }}
      />
      <AppButton label={t('games.backToGames')} variant="ghost" onPress={onExit} />
    </Card>
  );
}

const styles = gameViewStyles;
