import { router } from 'expo-router';
import { ChefHat, Gamepad2, Leaf, Lock, Moon, Sparkles, Timer } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { DraftNotice } from '@/components/draft-notice';
import { OviGuide } from '@/components/ovi-guide';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  MY_TIME_SECONDS,
  completeLoopCard,
  createLoopState,
  dayPartOf,
  oviKeyForPart,
  sanitizeLoopState,
  skipLoopCard,
  visibleLoopCards,
  type LoopCardId,
  type LoopState,
} from '@/features/daily-loop/daily-loop';
import { DailyLoopQuiz } from '@/features/daily-loop/daily-quiz-card';
import { isFeatureEnabled } from '@/features/flags';
import { formatClock } from '@/features/games/framework';
import { hasCollected, nextPlant, PLANTS } from '@/features/garden/garden';
import { ALL_RECIPES } from '@/features/kitchen/data';
import { localize, pickDailyRecipe } from '@/features/kitchen/filters';
import { formatDateRange, formatFullDate, formatLongDate, fromISODate, toISODate } from '@/lib/dates';
import type { DayEntry } from '@/lib/cycles';
import { predictNextPeriod } from '@/lib/prediction';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import { useCycleData } from '@/state/cycle-data';
import { useGarden } from '@/state/garden';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const LOOP_KEY = 'ovisphere.daily-loop.v1';

type Option = { value: number; key: TranslationKey };

const FLOW_OPTIONS: Option[] = [
  { value: 0, key: 'checkin.flow.none' },
  { value: 1, key: 'checkin.flow.spotting' },
  { value: 2, key: 'checkin.flow.light' },
  { value: 3, key: 'checkin.flow.medium' },
  { value: 4, key: 'checkin.flow.heavy' },
];

const CRAMPS_OPTIONS: Option[] = [
  { value: 0, key: 'checkin.cramps.none' },
  { value: 1, key: 'checkin.cramps.mild' },
  { value: 2, key: 'checkin.cramps.medium' },
  { value: 3, key: 'checkin.cramps.strong' },
];

const MOOD_OPTIONS: Option[] = [
  { value: 1, key: 'checkin.mood.low' },
  { value: 2, key: 'checkin.mood.okay' },
  { value: 3, key: 'checkin.mood.good' },
  { value: 4, key: 'checkin.mood.great' },
];

const ENERGY_OPTIONS: Option[] = [
  { value: 1, key: 'checkin.energy.low' },
  { value: 2, key: 'checkin.energy.okay' },
  { value: 3, key: 'checkin.energy.high' },
];

const SLEEP_OPTIONS: Option[] = [
  { value: 1, key: 'checkin.sleep.poor' },
  { value: 2, key: 'checkin.sleep.okay' },
  { value: 3, key: 'checkin.sleep.good' },
];

function ChipGroup({
  title,
  options,
  value,
  onChange,
  testIDPrefix,
}: {
  title: string;
  options: Option[];
  value: number;
  onChange: (next: number) => void;
  testIDPrefix: string;
}) {
  const t = useT();
  return (
    <View style={styles.group}>
      <AppText variant="smallStrong">{title}</AppText>
      <View style={styles.chipsRow} accessibilityRole="radiogroup">
        {options.map((option) => (
          <ChoiceChip
            key={option.value}
            testID={`${testIDPrefix}-${option.value}`}
            label={t(option.key)}
            selected={value === option.value}
            onPress={() => onChange(value === option.value ? 0 : option.value)}
          />
        ))}
      </View>
    </View>
  );
}

function SkipButton({ cardId, onSkip }: { cardId: LoopCardId; onSkip: (id: LoopCardId) => void }) {
  const t = useT();
  return (
    <AppButton
      testID={`loop-skip-${cardId}`}
      label={t('loop.skip')}
      variant="ghost"
      onPress={() => onSkip(cardId)}
    />
  );
}

export default function TodayScreen() {
  const t = useT();
  const { settings } = useSettings();
  const { cycles, entries, hydrated, error } = useCycleData();
  const { garden, addAction, addWater } = useGarden();
  const { colors, language } = useTheme();
  const today = new Date();
  const todayISO = toISODate(today);
  const dayPart = dayPartOf(today);
  const prediction = predictNextPeriod(cycles, todayISO);
  const dailyRecipe = pickDailyRecipe(ALL_RECIPES, todayISO, settings.lifeStage);
  const [gardenMessage, setGardenMessage] = useState<string | null>(null);
  const [loop, setLoop] = useState<LoopState>(() => createLoopState(todayISO));
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    let alive = true;
    secureGetJson<unknown>(LOOP_KEY)
      .then((stored) => {
        if (alive) setLoop(sanitizeLoopState(stored, todayISO));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [todayISO]);

  const saveLoop = (next: LoopState) => {
    setLoop(next);
    secureSetJson(LOOP_KEY, next).catch(() => {});
  };

  const skipCard = (id: LoopCardId) => saveLoop(skipLoopCard(loop, id));
  const completeCard = (id: LoopCardId) => saveLoop(completeLoopCard(loop, id));

  const showGardenReward = (awarded: number) => {
    setGardenMessage(awarded > 0 ? t('garden.reward', { count: awarded }) : t('garden.done'));
  };
  const handleWater = () => showGardenReward(addWater(todayISO).awarded);
  const handleStretch = () => showGardenReward(addAction('stretch', todayISO).awarded);
  const handleRest = () => showGardenReward(addAction('rest', todayISO).awarded);
  const gardenNext = nextPlant(garden);
  const waterToday = garden.water[todayISO] ?? 0;
  const oviKey = (
    hasCollected(garden, 'checkin', todayISO) ? 'ovi.checkinDone' : oviKeyForPart(dayPart)
  ) as TranslationKey;

  const lastPeriodLine = settings.lastPeriod ? (
    <AppText variant="small" color="textMuted">
      {t('today.lastPeriodSaved', {
        date: formatFullDate(fromISODate(settings.lastPeriod), language),
      })}
    </AppText>
  ) : null;

  const loopCards = visibleLoopCards(dayPart, loop);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="small" color="textMuted">
            {formatLongDate(today, language)}
          </AppText>
          <AppText variant="title">{t('today.greeting')}</AppText>
        </View>
      </View>

      <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
        <Lock size={16} color={colors.onAccentSoft} />
        <AppText variant="smallStrong" color="onAccentSoft">
          {t('today.privateBadge')}
        </AppText>
      </View>

      {isFeatureEnabled('oviGuide') ? <OviGuide messageKey={oviKey} quiet={settings.oviQuiet} /> : null}

      {error ? (
        <Card style={[styles.card, { backgroundColor: colors.dangerSoft, borderColor: 'transparent' }]}>
          <AppText variant="smallStrong" color="danger">
            {t('common.somethingWrong')}
          </AppText>
        </Card>
      ) : null}

      <Card style={styles.card} testID="next-period-card">
        <AppText variant="smallStrong" color="primary">
          {t('today.nextPeriodTitle')}
        </AppText>
        {prediction.status === 'ready' ? (
          <>
            <AppText variant="title" testID="next-period-range">
              {formatDateRange(prediction.nextStartLow, prediction.nextStartHigh, language)}
            </AppText>
            <AppText variant="body" color="textMuted">
              {prediction.irregular ? t('today.irregularNote') : t('today.predictedNote')}
            </AppText>
            <View style={styles.pillRow}>
              <View style={[styles.pill, { backgroundColor: colors.surfaceAlt }]}>
                <AppText variant="smallStrong" color="textMuted">
                  {t('today.periodLengthChip', { count: prediction.typicalPeriodLength })}
                </AppText>
              </View>
              {prediction.irregular ? (
                <View style={[styles.pill, { backgroundColor: colors.dangerSoft }]}>
                  <AppText variant="smallStrong" color="danger">
                    {t('today.irregularChip')}
                  </AppText>
                </View>
              ) : null}
            </View>
            {lastPeriodLine}
          </>
        ) : (
          <>
            <AppText variant="heading">{t('today.learningTitle')}</AppText>
            <AppText variant="body" color="textMuted">
              {t('today.learningBody')}
            </AppText>
            <View style={[styles.pill, { backgroundColor: colors.surfaceAlt }]}>
              <AppText variant="smallStrong" color="textMuted" testID="learning-progress">
                {t('today.learningProgress', {
                  count: prediction.periodsLogged,
                  total: prediction.periodsNeeded,
                })}
              </AppText>
            </View>
            {lastPeriodLine}
          </>
        )}
      </Card>

      <AppText variant="smallStrong" color="primary" style={styles.loopTitle}>
        {t('loop.title')}
      </AppText>
      <AppText variant="small" color="textMuted" style={styles.loopSubtitle}>
        {t('loop.subtitle')}
      </AppText>

      {loopCards.map((cardId) => {
        if (cardId === 'checkin') {
          return (
            <CheckInCard
              key={`checkin-${todayISO}-${hydrated ? (entries[todayISO]?.updatedAt ?? 'new') : 'loading'}`}
              todayISO={todayISO}
              entry={hydrated ? entries[todayISO] : undefined}
              hydrated={hydrated}
              onSaved={() => addAction('checkin', todayISO)}
              onSkip={() => skipCard('checkin')}
            />
          );
        }
        if (cardId === 'cook') {
          if (!isFeatureEnabled('recipeKitchen') || !dailyRecipe) return null;
          return (
            <CookTodayCard
              key="cook"
              recipeTitle={localize(dailyRecipe.title, language)}
              minutes={dailyRecipe.time_minutes}
              budgetKey={`kitchen.budget.${dailyRecipe.budget_level}` as TranslationKey}
              onOpen={() =>
                router.push({ pathname: '/recipe/[id]', params: { id: dailyRecipe.id } })
              }
              onSkip={() => skipCard('cook')}
            />
          );
        }
        if (cardId === 'nudge') {
          if (!isFeatureEnabled('wellnessGarden')) return null;
          return (
            <Card key="nudge" style={styles.card} tone="soft" testID="garden-card">
              <View style={styles.tipHeader}>
                <Leaf size={20} color={colors.primary} />
                <AppText variant="smallStrong" color="primary">
                  {t('loop.nudgeTitle')}
                </AppText>
              </View>
              <AppText variant="small" color="textMuted">
                {t('today.loopSubtitle')}
              </AppText>
              <AppText variant="smallStrong" color="primary" testID="garden-points">
                {t('garden.points', { count: garden.points })} ·{' '}
                {t('garden.restBlooms', { count: garden.restBlooms })}
              </AppText>
              <AppText variant="small" color="textMuted" testID="garden-water-count">
                {t('garden.waterCount', { count: waterToday })}
              </AppText>
              <View style={styles.loopButtons}>
                <AppButton testID="garden-water" label={t('garden.water')} variant="secondary" onPress={handleWater} />
                <AppButton
                  testID="garden-stretch"
                  label={t('garden.stretch')}
                  variant="secondary"
                  onPress={handleStretch}
                />
                <AppButton testID="garden-rest" label={t('garden.rest')} variant="ghost" onPress={handleRest} />
                <AppButton
                  testID="garden-open"
                  label={t('garden.open')}
                  variant="secondary"
                  onPress={() => router.push('/garden')}
                />
              </View>
              <AppText variant="small" color="textMuted">
                {gardenNext
                  ? t('garden.nextPlant', { count: gardenNext.remaining })
                  : t('garden.allPlants')}
              </AppText>
              {garden.unlocked.length > 0 ? (
                <AppText variant="small" color="textMuted">
                  {PLANTS.filter((plant) => garden.unlocked.includes(plant.id))
                    .map((plant) => t(plant.nameKey as TranslationKey))
                    .join(' · ')}
                </AppText>
              ) : null}
              {gardenMessage ? (
                <AppText variant="smallStrong" color="primary" testID="garden-message">
                  {gardenMessage}
                </AppText>
              ) : null}
              <SkipButton cardId="nudge" onSkip={skipCard} />
            </Card>
          );
        }
        if (cardId === 'quiz') {
          if (!isFeatureEnabled('dailyLoop')) return null;
          return (
            <Card key="quiz" style={styles.card} testID="loop-card-quiz">
              <View style={styles.tipHeader}>
                <Gamepad2 size={20} color={colors.primary} />
                <AppText variant="smallStrong" color="primary">
                  {t('loop.quizTitle')}
                </AppText>
              </View>
              <AppText variant="small" color="textMuted">
                {t('games.dailyQuizBody')}
              </AppText>
              <DailyLoopQuiz
                todayISO={todayISO}
                onDone={() => {
                  setQuizDone(true);
                  completeCard('quiz');
                }}
              />
              {quizDone ? (
                <AppText variant="small" color="textMuted" testID="today-quiz-saved">
                  {t('loop.quizSaved')}
                </AppText>
              ) : null}
              <SkipButton cardId="quiz" onSkip={skipCard} />
            </Card>
          );
        }
        if (cardId === 'mytime') {
          if (!isFeatureEnabled('dailyLoop')) return null;
          return <MyTimeCard key="mytime" onSkip={() => skipCard('mytime')} />;
        }
        if (cardId === 'winddown') {
          if (!isFeatureEnabled('dailyLoop')) return null;
          return (
            <WindDownCard
              key="winddown"
              done={loop.done.includes('winddown')}
              onDone={() => completeCard('winddown')}
              onSkip={() => skipCard('winddown')}
            />
          );
        }
        return null;
      })}

      <DraftNotice />
      <Card tone="accent">
        <View style={styles.tipHeader}>
          <Sparkles size={20} color={colors.onAccentSoft} />
          <AppText variant="smallStrong" color="onAccentSoft">
            {t('today.tipTitle')}
          </AppText>
        </View>
        <AppText variant="body" color="onAccentSoft">
          {t('today.tipBody')}
        </AppText>
      </Card>
    </Screen>
  );
}

function CookTodayCard({
  recipeTitle,
  minutes,
  budgetKey,
  onOpen,
  onSkip,
}: {
  recipeTitle: string;
  minutes: number;
  budgetKey: TranslationKey;
  onOpen: () => void;
  onSkip: () => void;
}) {
  const t = useT();
  const { colors } = useTheme();
  return (
    <Card style={styles.card} testID="today-recipe-card">
      <View style={styles.tipHeader}>
        <ChefHat size={20} color={colors.primary} />
        <AppText variant="smallStrong" color="primary">
          {t('kitchen.todayTitle')}
        </AppText>
      </View>
      <AppText variant="heading" testID="today-recipe-title">
        {recipeTitle}
      </AppText>
      <AppText variant="small" color="textMuted">
        {t('kitchen.minutes', { count: minutes })} · {t(budgetKey)}
      </AppText>
      <AppButton label={t('kitchen.todayCta')} testID="today-recipe-open" onPress={onOpen} />
      <SkipButton cardId="cook" onSkip={onSkip} />
    </Card>
  );
}

function MyTimeCard({ onSkip }: { onSkip: () => void }) {
  const t = useT();
  const { colors } = useTheme();
  const [left, setLeft] = useState(MY_TIME_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const done = left === 0;

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  return (
    <Card style={styles.card} tone="soft" testID="mytime-card">
      <View style={styles.tipHeader}>
        <Timer size={20} color={colors.primary} />
        <AppText variant="smallStrong" color="primary">
          {t('loop.myTimeTitle')}
        </AppText>
      </View>
      <AppText variant="body" color="textMuted">
        {t('loop.myTimeBody')}
      </AppText>
      <AppText variant="title" center testID="mytime-clock">
        {formatClock(left)}
      </AppText>
      {done ? (
        <AppText variant="smallStrong" color="primary" center testID="mytime-done">
          {t('loop.myTimeDone')}
        </AppText>
      ) : (
        <View style={styles.loopButtons}>
          <AppButton
            testID="mytime-toggle"
            label={running ? t('games.pause') : t('games.start')}
            onPress={() => setRunning((r) => !r)}
          />
          <AppButton
            testID="mytime-reset"
            label={t('games.reset')}
            variant="secondary"
            onPress={() => {
              setRunning(false);
              setLeft(MY_TIME_SECONDS);
            }}
          />
        </View>
      )}
      <SkipButton cardId="mytime" onSkip={onSkip} />
    </Card>
  );
}

function WindDownCard({
  done,
  onDone,
  onSkip,
}: {
  done: boolean;
  onDone: () => void;
  onSkip: () => void;
}) {
  const t = useT();
  const { colors } = useTheme();
  return (
    <Card style={styles.card} testID="winddown-card">
      <View style={styles.tipHeader}>
        <Moon size={20} color={colors.primary} />
        <AppText variant="smallStrong" color="primary">
          {t('loop.windDownTitle')}
        </AppText>
      </View>
      <AppText variant="body" color="textMuted">
        {t('loop.windDownBody')}
      </AppText>
      <AppText variant="small">1. {t('loop.windDownStep1')}</AppText>
      <AppText variant="small">2. {t('loop.windDownStep2')}</AppText>
      <AppText variant="small">3. {t('loop.windDownStep3')}</AppText>
      {done ? (
        <AppText variant="smallStrong" color="primary" testID="winddown-done-note">
          {t('loop.windDownDoneNote')}
        </AppText>
      ) : (
        <AppButton testID="winddown-done" label={t('loop.windDownDone')} onPress={onDone} />
      )}
      <SkipButton cardId="winddown" onSkip={onSkip} />
    </Card>
  );
}

function CheckInCard({
  todayISO,
  entry,
  hydrated,
  onSaved,
  onSkip,
}: {
  todayISO: string;
  entry: DayEntry | undefined;
  hydrated: boolean;
  onSaved: () => void;
  onSkip: () => void;
}) {
  const t = useT();
  const { colors, fontFor, easyMode } = useTheme();
  const { saveEntry } = useCycleData();
  const [flow, setFlow] = useState(entry?.flow ?? 0);
  const [cramps, setCramps] = useState(entry?.cramps ?? 0);
  const [mood, setMood] = useState(entry?.mood ?? 0);
  const [energy, setEnergy] = useState(entry?.energy ?? 0);
  const [sleep, setSleep] = useState(entry?.sleep ?? 0);
  const [note, setNote] = useState(entry?.note ?? '');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const saved = Boolean(entry);

  const markDirty = () => setDirty(true);

  const handleSave = async () => {
    if (busy) return;
    setBusy(true);
    await saveEntry({ date: todayISO, flow, cramps, mood, energy, sleep, note });
    onSaved();
    setBusy(false);
  };

  return (
    <Card style={styles.card} tone="soft" testID="loop-card-checkin">
      <AppText variant="heading">{t('today.checkinTitle')}</AppText>

      <ChipGroup
        title={t('checkin.flow')}
        options={FLOW_OPTIONS}
        value={flow}
        onChange={(next) => {
          setFlow(next);
          markDirty();
        }}
        testIDPrefix="checkin-flow"
      />
      <ChipGroup
        title={t('checkin.cramps')}
        options={CRAMPS_OPTIONS}
        value={cramps}
        onChange={(next) => {
          setCramps(next);
          markDirty();
        }}
        testIDPrefix="checkin-cramps"
      />
      <ChipGroup
        title={t('checkin.mood')}
        options={MOOD_OPTIONS}
        value={mood}
        onChange={(next) => {
          setMood(next);
          markDirty();
        }}
        testIDPrefix="checkin-mood"
      />
      <ChipGroup
        title={t('checkin.energy')}
        options={ENERGY_OPTIONS}
        value={energy}
        onChange={(next) => {
          setEnergy(next);
          markDirty();
        }}
        testIDPrefix="checkin-energy"
      />
      <ChipGroup
        title={t('checkin.sleep')}
        options={SLEEP_OPTIONS}
        value={sleep}
        onChange={(next) => {
          setSleep(next);
          markDirty();
        }}
        testIDPrefix="checkin-sleep"
      />

      <View style={styles.group}>
        <AppText variant="smallStrong">{t('checkin.noteLabel')}</AppText>
        <TextInput
          testID="checkin-note"
          value={note}
          onChangeText={(text) => {
            setNote(text);
            markDirty();
          }}
          placeholder={t('checkin.notePlaceholder')}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
          style={[
            styles.noteInput,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
              fontFamily: fontFor('regular'),
              fontSize: easyMode ? 21 : 18,
              lineHeight: easyMode ? 30 : 27,
            },
          ]}
        />
      </View>

      <AppButton
        label={saved && !dirty ? t('checkin.saved') : t('checkin.save')}
        onPress={handleSave}
        disabled={busy || !hydrated}
        testID="checkin-save"
      />
      {saved && !dirty ? (
        <AppText variant="small" color="textMuted" center testID="checkin-saved">
          {t('checkin.saved')}
        </AppText>
      ) : null}
      <SkipButton cardId="checkin" onSkip={onSkip} />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  headerText: { flex: 1, gap: 2 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginBottom: spacing.xl,
  },
  card: { gap: spacing.sm, marginBottom: spacing.lg },
  loopTitle: { marginTop: spacing.xs },
  loopSubtitle: { marginBottom: spacing.md },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  group: { gap: spacing.sm, marginTop: spacing.sm },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  noteInput: {
    minHeight: 96,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    textAlignVertical: 'top',
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  loopButtons: { gap: spacing.sm, marginTop: spacing.xs },
});
