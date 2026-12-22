import { router, useLocalSearchParams } from 'expo-router';

import { withFeatureGate } from '@/components/feature-gate';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { DraftNotice } from '@/components/draft-notice';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { isCommunityDraft } from '@/i18n/meta';
import { findRecipe, ingredientName } from '@/features/kitchen/data';
import { localize } from '@/features/kitchen/filters';
import { describeMeasure } from '@/features/kitchen/units';
import { toISODate } from '@/lib/dates';
import { useGarden } from '@/state/garden';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function speak(text: string, language: string) {
  if (typeof globalThis === 'undefined') return;
  const synth = (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language === 'bn' ? 'bn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
  synth.speak(utterance);
}

function stopSpeaking() {
  if (typeof globalThis === 'undefined') return;
  const synth = (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis;
  synth?.cancel();
}

function formatTimer(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function RecipeScreen() {
  const t = useT();
  const { colors, language, easyMode } = useTheme();
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const recipe = useMemo(() => (id ? findRecipe(id) : undefined), [id]);
  const [cookMode, setCookMode] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [timerLeft, setTimerLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [cookedNote, setCookedNote] = useState<string | null>(null);
  const { addAction } = useGarden();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const step = recipe?.steps[stepIndex];

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (!timerRunning || timerLeft === null) return;
    intervalRef.current = setInterval(() => {
      setTimerLeft((prev) => {
        if (prev === null || prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [timerRunning]);

  useEffect(() => () => stopSpeaking(), []);

  if (!recipe) {
    return (
      <Screen>
        <BackRow fallbackHref="/kitchen" />
        <AppText variant="heading">{t('kitchen.notFound')}</AppText>
        <AppButton
          label={t('kitchen.backToKitchen')}
          onPress={() => router.replace('/kitchen')}
          style={styles.mt}
        />
      </Screen>
    );
  }

  const goToStep = (next: number) => {
    stopSpeaking();
    const clamped = Math.max(0, Math.min(recipe.steps.length - 1, next));
    setStepIndex(clamped);
    setTimerRunning(false);
    const seconds = recipe.steps[clamped]?.timer_seconds ?? null;
    setTimerLeft(seconds);
  };

  const startCookMode = () => {
    setCookMode(true);
    setStepIndex(0);
    setTimerLeft(recipe.steps[0]?.timer_seconds ?? null);
    setTimerRunning(false);
  };

  if (cookMode && step) {
    const stepText = localize(step.text, language);
    return (
      <Screen>
        <BackRow fallbackHref="/kitchen" />
        <AppText variant="smallStrong" color="primary" testID="cook-step-count">
          {t('kitchen.stepOf', { current: stepIndex + 1, total: recipe.steps.length })}
        </AppText>
        <AppText variant="title">{localize(recipe.title, language)}</AppText>
        <Card style={styles.cookCard}>
          <AppText variant="heading" testID="cook-step-text" style={easyMode ? styles.cookTextEasy : styles.cookText}>
            {stepText}
          </AppText>
        </Card>
        {step.timer_seconds ? (
          <Card tone="soft" style={styles.timerCard}>
            <AppText variant="title" center testID="cook-timer">
              {formatTimer(timerLeft ?? step.timer_seconds)}
            </AppText>
            <View style={styles.rowWrap}>
              <AppButton
                testID="cook-timer-toggle"
                label={timerRunning ? t('kitchen.pauseTimer') : t('kitchen.startTimer')}
                onPress={() => {
                  if (timerLeft === null || timerLeft === 0) setTimerLeft(step.timer_seconds ?? 0);
                  setTimerRunning((r) => !r);
                }}
                variant="secondary"
              />
              <AppButton
                testID="cook-timer-reset"
                label={t('kitchen.resetTimer')}
                onPress={() => {
                  setTimerRunning(false);
                  setTimerLeft(step.timer_seconds ?? null);
                }}
                variant="ghost"
              />
            </View>
          </Card>
        ) : null}
        <View style={styles.rowWrap}>
          <AppButton
            testID="cook-listen"
            label={t('kitchen.listen')}
            variant="secondary"
            onPress={() => speak(stepText, language)}
          />
          <AppButton testID="cook-stop" label={t('kitchen.stop')} variant="ghost" onPress={stopSpeaking} />
        </View>
        <View style={styles.rowWrap}>
          <AppButton
            testID="cook-prev"
            label={t('kitchen.back')}
            variant="secondary"
            disabled={stepIndex === 0}
            onPress={() => goToStep(stepIndex - 1)}
          />
          <AppButton
            testID="cook-next"
            label={t('kitchen.next')}
            disabled={stepIndex >= recipe.steps.length - 1}
            onPress={() => goToStep(stepIndex + 1)}
          />
        </View>
        <AppButton
          testID="cook-exit"
          label={t('kitchen.exitCookMode')}
          variant="ghost"
          onPress={() => {
            stopSpeaking();
            setTimerRunning(false);
            setCookMode(false);
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <BackRow fallbackHref="/kitchen" />
      <AppText variant="title">{localize(recipe.title, language)}</AppText>
      <AppText variant="small" color="textMuted">
        {recipe.cuisine} · {recipe.region}
      </AppText>
      <View style={styles.tagRow}>
        {recipe.diet_tags.map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.accentSoft }]}>
            <AppText variant="small" color="onAccentSoft">
              {t(`kitchen.diet.${tag}` as TranslationKey)}
            </AppText>
          </View>
        ))}
        {isCommunityDraft(recipe) ? (
          <View style={[styles.tag, { backgroundColor: colors.surfaceAlt }]}>
            <AppText variant="small" color="textMuted">
              {t('kitchen.draft')}
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.metaRow}>
        <AppText variant="smallStrong">{t('kitchen.minutes', { count: recipe.time_minutes })}</AppText>
        <AppText variant="smallStrong">{t('kitchen.serves', { count: recipe.serves })}</AppText>
        <AppText variant="smallStrong">
          {t(`kitchen.budget.${recipe.budget_level}` as TranslationKey)}
        </AppText>
      </View>

      <Card tone="soft" style={styles.card}>
        <AppText variant="small" color="textMuted">
          {t('kitchen.disclaimer')}
        </AppText>
      </Card>
      <DraftNotice />

      <AppButton
        testID="recipe-cook-mode"
        label={t('kitchen.cookMode')}
        onPress={startCookMode}
        style={styles.mt}
      />
      <AppButton
        testID="recipe-cooked"
        label={t('kitchen.cooked')}
        variant="secondary"
        onPress={() => {
          const reward = addAction('recipe', toISODate(new Date()));
          setCookedNote(reward.awarded > 0 ? t('kitchen.cookedSaved') : t('garden.done'));
        }}
        style={styles.mb}
      />
      {cookedNote ? (
        <AppText variant="smallStrong" color="primary" testID="recipe-cooked-note" style={styles.mb}>
          {cookedNote}
        </AppText>
      ) : null}

      <Card style={styles.card}>
        <AppText variant="heading">{t('kitchen.ingredients')}</AppText>
        {recipe.ingredients.map((item, index) => (
          <AppText key={`${item.name_key}-${index}`} variant="body" testID={`recipe-ingredient-${index}`}>
            {ingredientName(item.name_key, language)} — {describeMeasure(item.qty, item.unit)}
          </AppText>
        ))}
      </Card>

      <Card style={styles.card}>
        <AppText variant="heading">{t('kitchen.steps')}</AppText>
        {recipe.steps.map((item, index) => (
          <AppText key={index} variant="body">
            {index + 1}. {localize(item.text, language)}
          </AppText>
        ))}
      </Card>

      {recipe.nutrition_tags.length > 0 ? (
        <Card tone="accent" style={styles.card}>
          {recipe.nutrition_tags.map((tag) => (
            <AppText key={tag.tag} variant="small" color="onAccentSoft">
              {t(`kitchen.tag.${tag.tag}` as TranslationKey)}: {localize(tag.why, language)}
            </AppText>
          ))}
        </Card>
      ) : null}

      {recipe.safety_flags.length > 0 ? (
        <Card tone="soft" style={styles.card}>
          <AppText variant="smallStrong">{t('kitchen.safety')}</AppText>
          {recipe.safety_flags.map((flag) => (
            <AppText key={flag.flag} variant="small" color="textMuted">
              {t(`kitchen.flag.${flag.flag}` as TranslationKey)}
            </AppText>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('recipeKitchen', RecipeScreen);

const styles = StyleSheet.create({
  card: { gap: spacing.xs, marginBottom: spacing.md, marginTop: spacing.sm },
  mt: { marginTop: spacing.md, marginBottom: spacing.md },
  mb: { marginBottom: spacing.md },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.sm },
  cookCard: { marginTop: spacing.lg, marginBottom: spacing.md, padding: spacing.xl },
  cookText: { fontSize: 28, lineHeight: 38 },
  cookTextEasy: { fontSize: 34, lineHeight: 46 },
  timerCard: { marginBottom: spacing.md, gap: spacing.sm },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
});
