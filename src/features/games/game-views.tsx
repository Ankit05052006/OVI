import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { useT } from '@/i18n/use-t';
import { useGarden } from '@/state/garden';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { MYTH_ITEMS, QUIZ_QUESTIONS, type QuizQuestion } from './content';
import {
  buildMemoryDeck,
  formatClock,
  pickDailyQuestions,
  scoreQuiz,
  type MemoryCard,
} from './framework';

type GameProps = { todayISO: string; onExit: () => void };

function useGameReward(todayISO: string) {
  const t = useT();
  const { addAction } = useGarden();
  const [message, setMessage] = useState<string | null>(null);
  const award = () => {
    const result = addAction('game', todayISO);
    if (result.awarded > 0) setMessage(t('games.gardenReward', { count: result.awarded }));
  };
  return { message, award };
}

export function DailyQuiz({ todayISO, onExit }: GameProps) {
  const t = useT();
  const { language, colors } = useTheme();
  const questions = useMemo(() => pickDailyQuestions(QUIZ_QUESTIONS, todayISO, 3), [todayISO]);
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

  if (done) {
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
          label={t('games.playAgain')}
          onPress={() => {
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
      <AppText variant="heading">{question.question[language]}</AppText>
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
  const questions = useMemo(() => pickDailyQuestions(pool, todayISO, 5), [pool, todayISO]);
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
          label={t('games.playAgain')}
          onPress={() => {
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
      <AppText variant="heading">{question.question[language]}</AppText>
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
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<'myth' | 'fact' | null>(null);
  const [done, setDone] = useState(false);
  const [right, setRight] = useState(0);
  const reward = useGameReward(todayISO);
  const item = MYTH_ITEMS[index];

  const pick = (value: 'myth' | 'fact') => {
    if (choice !== null) return;
    setChoice(value);
    if (value === item.truth) setRight((count) => count + 1);
  };

  const next = () => {
    if (index + 1 >= MYTH_ITEMS.length) {
      setDone(true);
      reward.award();
    } else {
      setIndex(index + 1);
      setChoice(null);
    }
  };

  if (done) {
    return (
      <Card style={styles.card} testID="myth-result">
        <AppText variant="heading">{t('games.wellDone')}</AppText>
        <AppText variant="body">
          {t('games.score', { correct: right, total: MYTH_ITEMS.length })}
        </AppText>
        {reward.message ? (
          <AppText variant="small" color="textMuted">
            {reward.message}
          </AppText>
        ) : null}
        <AppButton
          label={t('games.playAgain')}
          onPress={() => {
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
        {t('games.question', { current: index + 1, total: MYTH_ITEMS.length })}
      </AppText>
      <AppText variant="heading" testID="myth-statement">
        {item.statement[language]}
      </AppText>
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
          <AppButton testID="myth-next" label={index + 1 >= MYTH_ITEMS.length ? t('games.finish') : t('games.next')} onPress={next} />
        </>
      ) : null}
      <AppText variant="small" color="textMuted">
        {t('games.communityDraft')}
      </AppText>
    </Card>
  );
}

const ALPONA_COLORS = ['', '#8C2F55', '#1E7A70', '#D98E04', '#6B4FA0'];

export function Alpona({ onExit }: GameProps) {
  const t = useT();
  const { colors } = useTheme();
  const [cells, setCells] = useState<number[]>(() => Array.from({ length: 25 }, () => 0));
  const [saved, setSaved] = useState(false);

  const tap = (index: number) => {
    setSaved(false);
    setCells((prev) => {
      const next = [...prev];
      next[index] = (next[index] + 1) % ALPONA_COLORS.length;
      return next;
    });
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

  return (
    <Card style={styles.card} testID="alpona-game">
      <AppText variant="body" color="textMuted">
        {t('games.alponaHint')}
      </AppText>
      <View style={styles.alponaGrid}>
        {cells.map((value, index) => (
          <Pressable
            key={index}
            testID={`alpona-cell-${index}`}
            accessibilityRole="button"
            accessibilityLabel={`${t('games.alpona')} ${index + 1}`}
            onPress={() => tap(index)}
            style={[
              styles.alponaCell,
              {
                backgroundColor: value === 0 ? colors.surfaceAlt : ALPONA_COLORS[value],
                borderColor: colors.border,
                borderRadius: 24,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.row}>
        <AppButton
          testID="alpona-clear"
          label={t('games.alponaClear')}
          variant="secondary"
          onPress={() => {
            setCells(Array.from({ length: 25 }, () => 0));
            setSaved(false);
          }}
        />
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

const MEMORY_ICONS = ['🌸', '🥭', '🪔', '🌙', '🐟', '🌿'];

export function MemoryMatch({ todayISO, onExit }: GameProps) {
  const t = useT();
  const { colors, easyMode } = useTheme();
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildMemoryDeck(MEMORY_ICONS));
  const [open, setOpen] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [pairs, setPairs] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reward = useGameReward(todayISO);
  const totalPairs = MEMORY_ICONS.length;
  const done = pairs === totalPairs;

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
    setDeck(buildMemoryDeck(MEMORY_ICONS));
    setOpen([]);
    setMoves(0);
    setPairs(0);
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
          <AppButton testID="memory-again" label={t('games.playAgain')} onPress={restart} />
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
  alponaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  alponaCell: { width: 52, height: 52, borderWidth: 1.5 },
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

const styles = gameViewStyles;
