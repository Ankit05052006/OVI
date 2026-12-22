import { Bell, CalendarDays } from 'lucide-react-native';

import { withFeatureGate } from '@/components/feature-gate';
import { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BackRow } from '@/components/back-row';
import { Card } from '@/components/card';
import { ChoiceChip } from '@/components/choice-chip';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { useT } from '@/i18n/use-t';
import { toISODate } from '@/lib/dates';
import { predictNextPeriod } from '@/lib/prediction';
import { applyReminders, askReminderPermission } from '@/lib/reminders';
import { MAX_DAILY_NOTIFICATIONS, REMINDER_TIMES, buildReminderPlan, clampDailyTimes } from '@/lib/reminders-core';
import { useCycleData } from '@/state/cycle-data';
import { useSettings } from '@/state/settings';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Message = { kind: 'ok' | 'error'; text: string } | null;

function RemindersScreen() {
  const t = useT();
  const { colors, language } = useTheme();
  const { cycles } = useCycleData();
  const { settings, update } = useSettings();
  const [message, setMessage] = useState<Message>(null);

  const todayISO = toISODate(new Date());
  const prediction = useMemo(() => predictNextPeriod(cycles, todayISO), [cycles, todayISO]);
  const plan = buildReminderPlan({
    remindersEnabled: settings.remindersEnabled,
    reminderTime: settings.reminderTime,
    reminderTimes: settings.reminderTimes,
    periodReminderEnabled: settings.periodReminderEnabled,
    prediction,
    todayISO,
  });

  const toggleTime = (time: string) => {
    const current = settings.reminderTimes;
    let next: string[];
    if (current.includes(time)) {
      if (current.length === 1) return;
      next = current.filter((item) => item !== time);
    } else {
      if (current.length >= MAX_DAILY_NOTIFICATIONS) return;
      next = clampDailyTimes([...current, time]);
    }
    update({ reminderTimes: next, reminderTime: next[0] });
    changed();
  };

  useEffect(() => {
    const content = {
      dailyTitle: t('reminders.dailyTitle'),
      dailyBody: t('reminders.dailyText'),
      periodTitle: t('reminders.periodTitle'),
      periodBody: t('reminders.periodText'),
    };
    applyReminders(plan, content).catch(() => {});
    // The plan fields and the language are the real inputs. `t` is recreated on each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.dailyEnabled, plan.times.join(','), plan.periodDateISO, language]);

  const askPermission = async (): Promise<boolean> => {
    const ok = await askReminderPermission();
    if (!ok) setMessage({ kind: 'error', text: t('reminders.denied') });
    return ok;
  };

  const changed = () => {
    setMessage({ kind: 'ok', text: t('reminders.saved') });
  };

  const onDailyChange = async (value: boolean) => {
    if (value && !(await askPermission())) return;
    update({ remindersEnabled: value });
    changed();
  };

  const onPeriodChange = async (value: boolean) => {
    if (value && !(await askPermission())) return;
    update({ periodReminderEnabled: value });
    changed();
  };

  const switchColors = { false: colors.border, true: colors.primary };

  return (
    <Screen>
      <BackRow />
      <AppText variant="title" style={styles.title}>
        {t('reminders.title')}
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.intro}>
        {t('reminders.intro')}
      </AppText>

      <Card style={styles.card}>
        <ListRow
          icon={<Bell size={20} color={colors.accent} />}
          title={t('reminders.daily')}
          body={t('reminders.dailyBody')}
          right={
            <Switch
              accessibilityLabel={t('reminders.daily')}
              testID="reminders-daily-switch"
              value={settings.remindersEnabled}
              onValueChange={(value) => void onDailyChange(value)}
              trackColor={switchColors}
              thumbColor={colors.surface}
            />
          }
        />
        <AppText variant="smallStrong" color="primary" style={styles.label}>
          {t('reminders.times')}
        </AppText>
        <View style={styles.chips}>
          {REMINDER_TIMES.map((time) => (
            <ChoiceChip
              key={time}
              testID={`reminder-time-${time}`}
              label={time}
              selected={settings.reminderTimes.includes(time)}
              onPress={() => toggleTime(time)}
            />
          ))}
        </View>
        <AppText variant="small" color="textMuted" testID="reminders-budget-note">
          {t('reminders.budgetNote')}
        </AppText>
      </Card>

      <Card style={styles.card}>
        <ListRow
          icon={<CalendarDays size={20} color={colors.accent} />}
          title={t('reminders.period')}
          body={t('reminders.periodBody')}
          right={
            <Switch
              accessibilityLabel={t('reminders.period')}
              testID="reminders-period-switch"
              value={settings.periodReminderEnabled}
              onValueChange={(value) => void onPeriodChange(value)}
              trackColor={switchColors}
              thumbColor={colors.surface}
            />
          }
        />
        {settings.periodReminderEnabled && prediction.status !== 'ready' ? (
          <AppText variant="small" color="textMuted" testID="reminders-period-hint">
            {t('reminders.needPrediction')}
          </AppText>
        ) : null}
      </Card>

      {message ? (
        <AppText
          variant="smallStrong"
          color={message.kind === 'error' ? 'danger' : 'accent'}
          testID="reminders-status">
          {message.text}
        </AppText>
      ) : null}
      {Platform.OS === 'web' ? (
        <AppText variant="small" color="textMuted" style={styles.note} testID="reminders-web-note">
          {t('reminders.webNote')}
        </AppText>
      ) : null}
    </Screen>
  );
}

export default withFeatureGate('reminders', RemindersScreen);

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg },
  intro: { marginTop: spacing.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.lg, gap: spacing.md },
  label: { marginTop: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  note: { marginTop: spacing.sm },
});
