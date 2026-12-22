import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { DraftNotice } from '@/components/draft-notice';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  CYCLE_PHASES,
  DAILY_LINES,
  PERIOD_CHECKLIST,
  PHONE_TIPS,
  RESCUE_STEPS,
  RESCUE_TIMER_SECONDS,
  RITU_SEASONS,
  dailyLineFor,
  rituForPhase,
  unexpectedPeriodMessage,
  type CyclePhase,
} from '@/features/care/care';
import { formatClock } from '@/features/games/framework';
import { toISODate } from '@/lib/dates';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'ritu' | 'rescue' | 'period' | 'tutor' | 'daily';

const TABS: ReadonlyArray<{ id: Tab; key: TranslationKey; icon: string }> = [
  { id: 'ritu', key: 'care.tabRitu', icon: '🌦️' },
  { id: 'rescue', key: 'care.tabRescue', icon: '💗' },
  { id: 'period', key: 'care.tabPeriod', icon: '🎒' },
  { id: 'tutor', key: 'care.tabTutor', icon: '📱' },
  { id: 'daily', key: 'care.tabDaily', icon: '🌅' },
];

export default function CareScreen() {
  const t = useT();
  const { language, colors } = useTheme();
  const [tab, setTab] = useState<Tab>('ritu');

  return (
    <Screen>
      <BackRow />
      <AppText variant="title">{t('care.open')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('care.intro')}
      </AppText>
      <DraftNotice />

      <View style={styles.tabs}>
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              testID={`care-tab-${item.id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t(item.key)}
              onPress={() => setTab(item.id)}
              style={[
                styles.tab,
                { backgroundColor: active ? colors.accentSoft : colors.surfaceAlt, borderColor: colors.border },
              ]}>
              <AppText variant="body">{item.icon}</AppText>
              <AppText variant="smallStrong" color={active ? 'primary' : 'textMuted'}>
                {t(item.key)}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {tab === 'ritu' ? <RituTab /> : null}
      {tab === 'rescue' ? <RescueTab /> : null}
      {tab === 'period' ? <PeriodTab /> : null}
      {tab === 'tutor' ? <TutorTab /> : null}
      {tab === 'daily' ? <DailyTab /> : null}

      <Card tone="soft" style={styles.note}>
        <AppText variant="small" color="textMuted">
          {t('care.note')}
        </AppText>
      </Card>
    </Screen>
  );

  function RituTab() {
    const [phase, setPhase] = useState<CyclePhase>('menstrual');
    const month = new Date().getMonth() + 1;
    const season = rituForPhase(phase, month);
    return (
      <View testID="care-ritu">
        <Card style={styles.card}>
          <AppText variant="heading">{t('care.rituTitle')}</AppText>
          <AppText variant="small" color="textMuted">
            {t('care.rituBody')}
          </AppText>
          <View style={styles.chips}>
            {CYCLE_PHASES.map((item) => {
              const active = phase === item;
              return (
                <Pressable
                  key={item}
                  testID={`care-phase-${item}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setPhase(item)}
                  style={[
                    styles.chip,
                    { backgroundColor: active ? colors.accentSoft : colors.surfaceAlt, borderColor: colors.border },
                  ]}>
                  <AppText variant="smallStrong">{t(`care.phase.${item}` as TranslationKey)}</AppText>
                </Pressable>
              );
            })}
          </View>
          <View testID="care-season-card" style={[styles.season, { backgroundColor: colors.accentSoft }]}>
            <AppText variant="heading">{season.name[language]}</AppText>
            <AppText variant="small" color="textMuted">
              {season.months[language]}
            </AppText>
            <AppText variant="body">{season.body[language]}</AppText>
            <AppText variant="small" color="textMuted">
              🍲 {season.food[language]}
            </AppText>
            <AppText variant="small" color="textMuted">
              🤲 {season.care[language]}
            </AppText>
          </View>
        </Card>
        <AppText variant="smallStrong" color="primary" style={styles.section}>
          {t('care.allSeasons')}
        </AppText>
        {RITU_SEASONS.map((item) => (
          <Card key={item.id} style={styles.smallCard} testID={`care-season-${item.id}`}>
            <AppText variant="bodyStrong">{item.name[language]}</AppText>
            <AppText variant="small" color="textMuted">
              {item.months[language]} · {t(`care.phase.${item.phase}` as TranslationKey)}
            </AppText>
            <AppText variant="small">{item.care[language]}</AppText>
          </Card>
        ))}
      </View>
    );
  }

  function RescueTab() {
    const [seconds, setSeconds] = useState(RESCUE_TIMER_SECONDS);
    const [running, setRunning] = useState(false);

    useEffect(() => {
      if (!running) return;
      const timer = setInterval(() => {
        setSeconds((value) => {
          if (value <= 1) {
            setRunning(false);
            return 0;
          }
          return value - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }, [running]);

    return (
      <View testID="care-rescue">
        <Card style={styles.card}>
          <AppText variant="heading">{t('care.rescueTitle')}</AppText>
          <AppText variant="small" color="textMuted">
            {t('care.rescueBody')}
          </AppText>
          <AppText variant="title" color="primary" testID="rescue-clock">
            {formatClock(seconds)}
          </AppText>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppButton
                testID="rescue-toggle"
                label={running ? t('care.pause') : seconds === 0 ? t('care.restart') : t('care.start')}
                onPress={() => {
                  if (seconds === 0) setSeconds(RESCUE_TIMER_SECONDS);
                  setRunning((value) => !value);
                }}
              />
            </View>
            <View style={styles.flex}>
              <AppButton
                testID="rescue-reset"
                variant="secondary"
                label={t('care.reset')}
                onPress={() => {
                  setRunning(false);
                  setSeconds(RESCUE_TIMER_SECONDS);
                }}
              />
            </View>
          </View>
          {seconds === 0 ? (
            <AppText variant="bodyStrong" color="primary" testID="rescue-done">
              {t('care.timerDone')}
            </AppText>
          ) : null}
        </Card>
        {RESCUE_STEPS.map((item) => (
          <Card key={item.id} style={styles.smallCard} testID={`rescue-step-${item.id}`}>
            <AppText variant="bodyStrong">
              {item.icon} {item.title[language]}
            </AppText>
            <AppText variant="small" color="textMuted">
              {item.body[language]}
            </AppText>
          </Card>
        ))}
        <Card tone="soft" style={styles.card}>
          <AppText variant="small" color="textMuted">
            {t('care.severeNote')}
          </AppText>
        </Card>
      </View>
    );
  }

  function PeriodTab() {
    const [codeWord, setCodeWord] = useState('Chai');
    const [checked, setChecked] = useState<string[]>([]);
    const toggle = (id: string) =>
      setChecked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
    return (
      <View testID="care-period">
        <Card style={styles.card}>
          <AppText variant="heading">{t('care.periodTitle')}</AppText>
          <AppText variant="small" color="textMuted">
            {t('care.periodBody')}
          </AppText>
          <AppText variant="smallStrong">{t('care.codeWord')}</AppText>
          <TextInput
            testID="period-code-input"
            accessibilityLabel={t('care.codeWord')}
            value={codeWord}
            onChangeText={setCodeWord}
            maxLength={30}
            placeholder={t('care.codeWordPlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}
          />
          <View style={[styles.message, { backgroundColor: colors.accentSoft }]}>
            <AppText variant="body" testID="period-message">
              {unexpectedPeriodMessage(language, codeWord)}
            </AppText>
          </View>
        </Card>
        <Card style={styles.card}>
          <AppText variant="bodyStrong">{t('care.packList')}</AppText>
          {PERIOD_CHECKLIST.map((item) => {
            const on = checked.includes(item.id);
            return (
              <Pressable
                key={item.id}
                testID={`period-check-${item.id}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={item.label[language]}
                onPress={() => toggle(item.id)}
                style={styles.checkRow}>
                <AppText variant="body">{on ? '☑️' : '⬜'}</AppText>
                <AppText variant="body" style={styles.flex}>
                  {item.label[language]}
                </AppText>
              </Pressable>
            );
          })}
          <AppText variant="small" color="textMuted" testID="period-progress">
            {t('care.packedCount', { done: checked.length, total: PERIOD_CHECKLIST.length })}
          </AppText>
        </Card>
      </View>
    );
  }

  function TutorTab() {
    const [done, setDone] = useState<string[]>([]);
    const toggle = (id: string) =>
      setDone((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
    return (
      <View testID="care-tutor">
        <Card tone="soft" style={styles.card}>
          <AppText variant="bodyStrong">{t('care.tutorTitle')}</AppText>
          <AppText variant="small" color="textMuted">
            {t('care.tutorBody')}
          </AppText>
          <AppText variant="smallStrong" color="primary" testID="tutor-progress">
            {t('care.packedCount', { done: done.length, total: PHONE_TIPS.length })}
          </AppText>
        </Card>
        {PHONE_TIPS.map((tip) => {
          const on = done.includes(tip.id);
          return (
            <Pressable
              key={tip.id}
              testID={`tutor-tip-${tip.id}`}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tip.title[language]}
              onPress={() => toggle(tip.id)}>
              <Card style={styles.smallCard}>
                <AppText variant="bodyStrong">
                  {tip.icon} {tip.title[language]} {on ? '✅' : ''}
                </AppText>
                <AppText variant="small" color="textMuted">
                  {tip.body[language]}
                </AppText>
              </Card>
            </Pressable>
          );
        })}
      </View>
    );
  }

  function DailyTab() {
    const todayISO = toISODate(new Date());
    const base = DAILY_LINES.findIndex((line) => line.id === dailyLineFor(todayISO).id);
    const [index, setIndex] = useState(base < 0 ? 0 : base);
    const line = DAILY_LINES[index % DAILY_LINES.length];
    return (
      <View testID="care-daily">
        <Card style={styles.card}>
          <AppText variant="heading">{t('care.dailyTitle')}</AppText>
          <View style={[styles.message, { backgroundColor: colors.accentSoft }]}>
            <AppText variant="heading" testID="daily-line-text">
              {line.text[language]}
            </AppText>
            <AppText variant="small" color="textMuted">
              — {line.source[language]}
            </AppText>
          </View>
          <AppButton
            testID="daily-next"
            label={t('care.anotherLine')}
            onPress={() => setIndex((value) => (value + 1) % DAILY_LINES.length)}
          />
        </Card>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  card: { padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm },
  smallCard: { padding: spacing.md, marginBottom: spacing.sm, gap: 4 },
  note: { marginTop: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 1 },
  season: { padding: spacing.md, borderRadius: radius.md, gap: 4, marginTop: spacing.xs },
  section: { marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    minHeight: 48,
  },
  message: { padding: spacing.md, borderRadius: radius.md, gap: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs, minHeight: 44 },
});
