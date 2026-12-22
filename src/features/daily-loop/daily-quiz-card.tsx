import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { useT } from '@/i18n/use-t';
import { useGarden } from '@/state/garden';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { QUIZ_QUESTIONS } from '@/features/games/content';
import { pickDailyQuestions, scoreQuiz } from '@/features/games/framework';

type Props = {
  todayISO: string;
  onDone: () => void;
};

/** Daily 3-question quiz inside the Today loop. Awards garden points once a day. */
export function DailyLoopQuiz({ todayISO, onDone }: Props) {
  const t = useT();
  const { language, colors } = useTheme();
  const { addAction } = useGarden();
  const questions = useMemo(() => pickDailyQuestions(QUIZ_QUESTIONS, todayISO, 3), [todayISO]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [rewardMessage, setRewardMessage] = useState<string | null>(null);
  const question = questions[index];

  useEffect(() => {
    if (!finished) return;
    const reward = addAction('game', todayISO);
    if (reward.awarded > 0) setRewardMessage(t('games.gardenReward', { count: reward.awarded }));
    onDone();
    // Award once when the quiz finishes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const choose = (option: number) => {
    if (selected !== null || !question) return;
    setSelected(option);
    if (option === question.answer) setCorrect((c) => c + 1);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setCorrect(0);
    setFinished(false);
  };

  if (finished || !question) {
    const result = scoreQuiz(correct, questions.length);
    return (
      <View testID="today-quiz-result">
        <AppText variant="bodyStrong" color="primary" testID="today-quiz-score">
          {t(result.messageKey)} · {t('games.score', { correct: result.correct, total: questions.length })}
        </AppText>
        {rewardMessage ? (
          <AppText variant="small" color="textMuted">
            {rewardMessage}
          </AppText>
        ) : null}
        <View style={styles.row}>
          <AppButton
            testID="today-quiz-again"
            label={t('games.playAgain')}
            variant="secondary"
            onPress={restart}
          />
        </View>
      </View>
    );
  }

  return (
    <View testID="today-quiz-card" style={styles.wrap}>
      <AppText variant="smallStrong" color="primary">
        {t('games.question', { current: index + 1, total: questions.length })}
      </AppText>
      <AppText variant="bodyStrong" testID="today-quiz-question">
        {question.question[language]}
      </AppText>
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
            testID={`today-quiz-option-${i}`}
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
          <AppText variant="small" color="textMuted" testID="today-quiz-why">
            {question.why[language]}
          </AppText>
          <AppButton
            testID="today-quiz-next"
            label={index + 1 >= questions.length ? t('games.finish') : t('games.next')}
            onPress={next}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginTop: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  option: {
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
  },
});
