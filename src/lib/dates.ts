import type { Language } from '@/i18n/languages';

export type DateChoice = 'today' | 'yesterday' | 'skip';

export const LOCALES: Record<Language, string> = {
  en: 'en-IN',
  bn: 'bn-IN',
  hi: 'hi-IN',
};

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Whole days from startISO to endISO. Negative when end is earlier. */
export function daysBetween(startISO: string, endISO: string): number {
  return Math.round((fromISODate(endISO).getTime() - fromISODate(startISO).getTime()) / 86_400_000);
}

/** Every ISO day from startISO to endISO, both included. */
export function eachDay(startISO: string, endISO: string): string[] {
  const days: string[] = [];
  let current = fromISODate(startISO);
  const end = fromISODate(endISO);
  let guard = 0;
  while (current.getTime() <= end.getTime() && guard < 400) {
    days.push(toISODate(current));
    current = addDays(current, 1);
    guard += 1;
  }
  return days;
}

/** Month grid with Monday first. Days outside the month are null. */
export function getMonthMatrix(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(new Date(year, month, day));
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function formatMonthYear(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], { month: 'long', year: 'numeric' }).format(date);
}

export function formatLongDate(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function formatFullDate(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDayNumber(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], { day: 'numeric' }).format(date);
}

function formatDay(iso: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], { day: 'numeric' }).format(fromISODate(iso));
}

function formatShortMonth(iso: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALES[language], { month: 'short' })
    .format(fromISODate(iso))
    .replace(/\.$/, '');
}

/** "14–16 Jan" in one month, "28 Jan – 2 Feb" across months, with years when they differ. */
export function formatDateRange(lowISO: string, highISO: string, language: Language): string {
  if (lowISO === highISO) return `${formatDay(lowISO, language)} ${formatShortMonth(lowISO, language)}`;
  const low = fromISODate(lowISO);
  const high = fromISODate(highISO);
  const lowText = `${formatDay(lowISO, language)} ${formatShortMonth(lowISO, language)}`;
  const highText = `${formatDay(highISO, language)} ${formatShortMonth(highISO, language)}`;
  if (low.getFullYear() === high.getFullYear() && low.getMonth() === high.getMonth()) {
    return `${formatDay(lowISO, language)}–${formatDay(highISO, language)} ${formatShortMonth(lowISO, language)}`;
  }
  if (low.getFullYear() === high.getFullYear()) return `${lowText} – ${highText}`;
  return `${lowText} ${low.getFullYear()} – ${highText} ${high.getFullYear()}`;
}
