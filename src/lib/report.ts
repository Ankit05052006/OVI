import type { Language } from '@/i18n/languages';
import type { Translate } from '@/i18n/use-t';
import { effectiveEndDate, periodLengthDays, sortCycles, type CycleRecord, type DayEntry } from './cycles';
import { formatDateRange, formatFullDate, fromISODate } from './dates';
import { summarizeCycles } from './prediction';

/** Builds a short plain-text health report for a doctor. It never diagnoses. */
export function buildDoctorReport(input: {
  cycles: CycleRecord[];
  entries: DayEntry[];
  todayISO: string;
  language: Language;
  t: Translate;
}): string {
  const { cycles, entries, todayISO, language, t } = input;
  const lines: string[] = [];

  lines.push(t('report.heading'));
  lines.push(t('report.madeOn', { date: formatFullDate(fromISODate(todayISO), language) }));
  lines.push(t('report.disclaimer'));
  lines.push('');

  const sorted = sortCycles(cycles);
  const stats = summarizeCycles(sorted, todayISO);

  lines.push(t('report.summary'));
  if (sorted.length === 0 && entries.length === 0) {
    lines.push(t('report.empty'));
  } else {
    lines.push(t('report.periodsLogged', { count: sorted.length }));
    if (stats.avgCycle !== null && stats.shortestCycle !== null && stats.longestCycle !== null) {
      lines.push(
        t('report.averageCycle', {
          avg: stats.avgCycle,
          short: stats.shortestCycle,
          long: stats.longestCycle,
        }),
      );
      lines.push(stats.irregular ? t('report.irregular') : t('report.regular'));
    } else {
      lines.push(t('report.notEnoughCycles'));
    }
    if (stats.periodLengths.length > 0) {
      lines.push(t('report.typicalPeriod', { count: stats.typicalPeriodLength }));
    }
  }
  lines.push('');

  if (sorted.length > 0) {
    lines.push(t('report.periods'));
    for (const cycle of sorted) {
      const end = effectiveEndDate(cycle, todayISO);
      const range = formatDateRange(cycle.startDate, end, language);
      const length =
        cycle.endDate === null
          ? t('calendar.ongoing')
          : t('calendar.periodLengthDays', { count: periodLengthDays(cycle, todayISO) });
      lines.push(`- ${range} (${length})`);
    }
    lines.push('');
  }

  if (entries.length > 0) {
    const sortedEntries = [...entries].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    lines.push(t('report.checkins'));
    lines.push(t('report.checkinsLogged', { count: sortedEntries.length }));
    lines.push(t('report.heavyFlow', { count: sortedEntries.filter((entry) => entry.flow === 4).length }));
    lines.push(t('report.strongCramps', { count: sortedEntries.filter((entry) => entry.cramps === 3).length }));
    lines.push('');
    const notes = sortedEntries.filter((entry) => entry.note.trim().length > 0);
    if (notes.length > 0) {
      lines.push(t('report.notes'));
      for (const entry of notes) {
        lines.push(`- ${formatDateRange(entry.date, entry.date, language)}: ${entry.note.trim()}`);
      }
      lines.push('');
    }
  }

  return `${lines.join('\n').trim()}\n`;
}
