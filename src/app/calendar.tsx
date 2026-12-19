import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { IconButton } from '@/components/icon-button';
import { Screen } from '@/components/screen';
import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import {
  effectiveEndDate,
  findCycleForDate,
  isDateInOpenCycle,
  periodLengthDays,
  sortCycles,
  visiblePeriodDates,
} from '@/lib/cycles';
import {
  addMonths,
  formatDateRange,
  formatDayNumber,
  formatFullDate,
  formatMonthYear,
  fromISODate,
  getMonthMatrix,
  isSameDay,
  startOfMonth,
  toISODate,
} from '@/lib/dates';
import { useCycleData } from '@/state/cycle-data';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const WEEKDAYS: TranslationKey[] = [
  'weekdays.mon',
  'weekdays.tue',
  'weekdays.wed',
  'weekdays.thu',
  'weekdays.fri',
  'weekdays.sat',
  'weekdays.sun',
];

export default function CalendarScreen() {
  const t = useT();
  const { colors, language } = useTheme();
  const { cycles, hydrated, startPeriod, endPeriod, removeCycle, error } = useCycleData();
  const today = new Date();
  const todayISO = toISODate(today);
  const [month, setMonth] = useState(() => startOfMonth(today));
  const [selectedISO, setSelectedISO] = useState(todayISO);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [busy, setBusy] = useState(false);

  const weeks = useMemo(() => getMonthMatrix(month.getFullYear(), month.getMonth()), [month]);
  const periodDates = useMemo(() => visiblePeriodDates(cycles, todayISO), [cycles, todayISO]);
  const history = useMemo(() => sortCycles(cycles).reverse(), [cycles]);

  const selectedDate = fromISODate(selectedISO);
  const isFuture = selectedISO > todayISO;
  const cycleForSelected = findCycleForDate(cycles, selectedISO, todayISO);
  const inOpenCycle = cycleForSelected !== null && isDateInOpenCycle(cycleForSelected, selectedISO, todayISO);

  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    await action();
    setBusy(false);
  };

  const selectDay = (iso: string) => {
    setSelectedISO(iso);
    setConfirmRemove(false);
  };

  const hint = isFuture
    ? t('calendar.futureHint')
    : cycleForSelected
      ? cycleForSelected.endDate === null
        ? t('calendar.openPeriodHint')
        : t('calendar.periodDayHint')
      : t('calendar.noPeriodHint');

  return (
    <Screen>
      <AppText variant="title">{t('calendar.title')}</AppText>
      <AppText variant="body" color="textMuted" style={styles.subtitle}>
        {t('calendar.subtitle')}
      </AppText>

      {error ? (
        <Card style={[styles.errorCard, { backgroundColor: colors.dangerSoft }]}>
          <AppText variant="smallStrong" color="danger">
            {t('common.somethingWrong')}
          </AppText>
        </Card>
      ) : null}

      <Card style={styles.card}>
        <View style={styles.monthRow}>
          <IconButton
            label={t('calendar.prevMonth')}
            testID="calendar-prev"
            onPress={() => setMonth((current) => addMonths(current, -1))}>
            <ChevronLeft size={24} color={colors.text} />
          </IconButton>
          <AppText variant="heading" style={styles.monthLabel}>
            {formatMonthYear(month, language)}
          </AppText>
          <IconButton
            label={t('calendar.nextMonth')}
            testID="calendar-next"
            onPress={() => setMonth((current) => addMonths(current, 1))}>
            <ChevronRight size={24} color={colors.text} />
          </IconButton>
        </View>

        <View style={styles.weekRow}>
          {WEEKDAYS.map((key) => (
            <View key={key} style={styles.cell}>
              <AppText variant="smallStrong" color="textMuted" center>
                {t(key)}
              </AppText>
            </View>
          ))}
        </View>

        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((day, dayIndex) => {
              if (!day) return <View key={dayIndex} style={styles.cell} />;
              const iso = toISODate(day);
              const isToday = isSameDay(day, today);
              const isPeriod = periodDates.has(iso);
              const isSelected = iso === selectedISO;
              const future = iso > todayISO;
              const backgroundColor = isToday ? colors.primary : isPeriod ? colors.primarySoft : 'transparent';
              const textColor = isToday ? 'onPrimary' : isPeriod ? 'onPrimarySoft' : 'text';
              return (
                <View key={dayIndex} style={styles.cell}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={formatFullDate(day, language)}
                    accessibilityState={{ selected: isSelected, disabled: future }}
                    disabled={future}
                    testID={`calendar-day-${iso}`}
                    onPress={() => selectDay(iso)}
                    style={({ pressed }) => [
                      styles.dayButton,
                      {
                        backgroundColor,
                        borderColor: isSelected ? colors.primary : 'transparent',
                        opacity: future ? 0.35 : pressed ? 0.75 : 1,
                      },
                    ]}>
                    <AppText variant="smallStrong" color={textColor} center>
                      {formatDayNumber(day, language)}
                    </AppText>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </Card>

      <Card style={styles.card} testID="selected-day-card">
        <AppText variant="smallStrong" color="primary">
          {t('calendar.selectedDay')}
        </AppText>
        <AppText variant="heading">{formatFullDate(selectedDate, language)}</AppText>
        <AppText variant="small" color="textMuted">
          {hint}
        </AppText>
        {!isFuture ? (
          <View style={styles.actions}>
            {!cycleForSelected ? (
              <AppButton
                label={t('calendar.periodStarted')}
                onPress={() => void run(() => startPeriod(selectedISO))}
                disabled={busy || !hydrated}
                testID="period-start"
              />
            ) : null}
            {inOpenCycle ? (
              <AppButton
                variant="secondary"
                label={t('calendar.periodEnded')}
                onPress={() => void run(() => endPeriod(selectedISO))}
                disabled={busy}
                testID="period-end"
              />
            ) : null}
            {cycleForSelected ? (
              <AppButton
                variant="ghost"
                label={confirmRemove ? t('calendar.confirmRemove') : t('calendar.removePeriod')}
                onPress={() => {
                  if (!confirmRemove) {
                    setConfirmRemove(true);
                    return;
                  }
                  setConfirmRemove(false);
                  const cycleId = cycleForSelected.id;
                  void run(() => removeCycle(cycleId));
                }}
                disabled={busy}
                testID="period-remove"
              />
            ) : null}
          </View>
        ) : null}
      </Card>

      {history.length > 0 ? (
        <Card style={styles.card} testID="history-card">
          <AppText variant="heading">{t('calendar.historyTitle')}</AppText>
          {history.map((cycle) => {
            const end = effectiveEndDate(cycle, todayISO);
            const range = formatDateRange(cycle.startDate, end, language);
            const sameYear = cycle.startDate.slice(0, 4) === end.slice(0, 4);
            const length = periodLengthDays(cycle, todayISO);
            return (
              <View key={cycle.id} style={styles.historyRow} testID={`history-${cycle.id}`}>
                <View style={[styles.historyDot, { backgroundColor: colors.primary }]} />
                <View style={styles.historyText}>
                  <AppText variant="bodyStrong">
                    {sameYear ? `${range} ${cycle.startDate.slice(0, 4)}` : range}
                  </AppText>
                  <AppText variant="small" color="textMuted">
                    {cycle.endDate === null
                      ? t('calendar.ongoing')
                      : t('calendar.periodLengthDays', { count: length })}
                  </AppText>
                </View>
              </View>
            );
          })}
        </Card>
      ) : (
        <Card tone="soft">
          <View style={styles.emptyRow}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
              <CalendarDays size={26} color={colors.primary} />
            </View>
            <View style={styles.emptyText}>
              <AppText variant="bodyStrong">{t('calendar.emptyTitle')}</AppText>
              <AppText variant="small" color="textMuted">
                {t('calendar.emptyBody')}
              </AppText>
            </View>
          </View>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { marginBottom: spacing.xl },
  errorCard: { marginBottom: spacing.lg, borderColor: 'transparent' },
  card: { marginBottom: spacing.lg },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  monthLabel: { flex: 1, textAlign: 'center', textTransform: 'capitalize' },
  weekRow: { flexDirection: 'row' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', justifyContent: 'center', paddingVertical: 3 },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  historyDot: { width: 12, height: 12, borderRadius: 6 },
  historyText: { flex: 1, gap: 2 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { flex: 1, gap: 2 },
});
