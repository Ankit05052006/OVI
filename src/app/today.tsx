import { router } from 'expo-router';
import { Check, ChefHat, Lock, Sparkles } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { Screen } from '@/components/screen';
import { OviMark } from '@/components/wordmark';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import { ALL_RECIPES } from '@/features/kitchen/data';
import { localize, pickDailyRecipe } from '@/features/kitchen/filters';
import { formatDateRange, formatFullDate, formatLongDate, fromISODate, toISODate } from '@/lib/dates';
import { predictNextPeriod } from '@/lib/prediction';
import { useCycleData } from '@/state/cycle-data';
import { useSettings } from '@/state/settings';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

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

export default function TodayScreen() {
  const t = useT();
  const { settings } = useSettings();
  const { cycles, entries, hydrated, saveEntry, error } = useCycleData();
  const { colors, language, fontFor, easyMode } = useTheme();
  const today = new Date();
  const todayISO = toISODate(today);
  const prediction = useMemo(() => predictNextPeriod(cycles, todayISO), [cycles, todayISO]);
  const dailyRecipe = useMemo(
    () => pickDailyRecipe(ALL_RECIPES, todayISO, settings.lifeStage),
    [todayISO, settings.lifeStage],
  );

  const [flow, setFlow] = useState(0);
  const [cramps, setCramps] = useState(0);
  const [mood, setMood] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [sleep, setSleep] = useState(0);
  const [note, setNote] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    const entry = entries[todayISO];
    setFlow(entry?.flow ?? 0);
    setCramps(entry?.cramps ?? 0);
    setMood(entry?.mood ?? 0);
    setEnergy(entry?.energy ?? 0);
    setSleep(entry?.sleep ?? 0);
    setNote(entry?.note ?? '');
    setDirty(false);
    setSaved(Boolean(entry));
  }, [hydrated, todayISO, entries]);

  const markDirty = () => {
    setDirty(true);
    setSaved(false);
  };

  const handleSave = async () => {
    if (busy) return;
    setBusy(true);
    await saveEntry({ date: todayISO, flow, cramps, mood, energy, sleep, note });
    setBusy(false);
  };

  const lastPeriodLine = settings.lastPeriod ? (
    <AppText variant="small" color="textMuted">
      {t('today.lastPeriodSaved', {
        date: formatFullDate(fromISODate(settings.lastPeriod), language),
      })}
    </AppText>
  ) : null;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="small" color="textMuted">
            {formatLongDate(today, language)}
          </AppText>
          <AppText variant="title">{t('today.greeting')}</AppText>
        </View>
        <OviMark size={48} />
      </View>

      <View style={[styles.badge, { backgroundColor: colors.accentSoft }]}>
        <Lock size={16} color={colors.onAccentSoft} />
        <AppText variant="smallStrong" color="onAccentSoft">
          {t('today.privateBadge')}
        </AppText>
      </View>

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

      {dailyRecipe ? (
        <Card style={styles.card} testID="today-recipe-card">
          <View style={styles.tipHeader}>
            <ChefHat size={20} color={colors.primary} />
            <AppText variant="smallStrong" color="primary">
              {t('kitchen.todayTitle')}
            </AppText>
          </View>
          <AppText variant="heading" testID="today-recipe-title">
            {localize(dailyRecipe.title, language)}
          </AppText>
          <AppText variant="small" color="textMuted">
            {t('kitchen.minutes', { count: dailyRecipe.time_minutes })} ·{' '}
            {t(`kitchen.budget.${dailyRecipe.budget_level}` as TranslationKey)}
          </AppText>
          <AppButton
            label={t('kitchen.todayCta')}
            testID="today-recipe-open"
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: dailyRecipe.id } })}
          />
        </Card>
      ) : null}

      <Card style={styles.card} tone="soft">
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
          icon={saved && !dirty ? <Check size={20} color={colors.onPrimary} /> : undefined}
        />
        {saved && !dirty ? (
          <AppText variant="small" color="textMuted" center testID="checkin-saved">
            {t('checkin.saved')}
          </AppText>
        ) : null}
      </Card>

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
});
