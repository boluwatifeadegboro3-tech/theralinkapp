import { activityName } from '@/lib/activityName';

/** Fixed rules behind the Progress month: how a day felt, and one plain line about the month. Never AI, never a number shown. */
export type DayFelt = 'good' | 'okay' | 'hard';

export interface MonthEntry { id: string; at: string; mood: number | null; feelings: string[]; words: string; moment: string | null }
export interface MonthAction { id: string; at: string; title: string; source: string | null; helped: boolean | null }
export interface ProgressDay { key: string; felt: DayFelt | null; entries: MonthEntry[]; actions: MonthAction[] }

/** The activity's name, without the quote marks it carries inside a sentence. */
const nameOf = (title: string | null, source: string | null) => activityName(title, source).replace(/^"([^"]*)"$/, '$1');
const two = (n: number) => String(n).padStart(2, '0');
/** The day on the person's own clock, as 2026-12-29. */
export const dayKeyOf = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const monthKeyOf = (d: Date) => dayKeyOf(d).slice(0, 7);
/** Noon, so a clock change can never move it to the day before. */
export const dateOfDay = (key: string) => new Date(`${key}T12:00:00`);

/** A day or month from the address, or null when it is not a real one or has not happened yet. */
export function readDay(raw: string | null, now: Date): string | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const d = dateOfDay(raw);
  return !Number.isNaN(d.getTime()) && dayKeyOf(d) === raw && raw <= dayKeyOf(now) ? raw : null;
}
export function readMonth(raw: string | null, now: Date): string {
  const today = monthKeyOf(now);
  return raw && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) && raw <= today ? raw : today;
}
export function moveMonth(key: string, by: number): string {
  const [y, m] = key.split('-').map(Number);
  return monthKeyOf(new Date(y, m - 1 + by, 1));
}

/** A day with several check-ins takes their middle. A tie leans to the harder word, so a hard day never looks better than it was. */
export function feltOf(moods: number[]): DayFelt | null {
  if (!moods.length) return null;
  const mean = moods.reduce((a, b) => a + b, 0) / moods.length;
  return mean >= 7 ? 'good' : mean >= 5 ? 'okay' : 'hard';
}

export function daysOfMonth(entries: MonthEntry[], actions: MonthAction[]): Map<string, ProgressDay> {
  const days = new Map<string, ProgressDay>();
  const day = (at: string) => {
    const key = dayKeyOf(new Date(at));
    if (!days.has(key)) days.set(key, { key, felt: null, entries: [], actions: [] });
    return days.get(key)!;
  };
  entries.forEach((e) => day(e.at).entries.push(e));
  actions.forEach((a) => day(a.at).actions.push(a));
  days.forEach((d) => { d.felt = feltOf(d.entries.map((e) => e.mood).filter((m): m is number => m !== null)); });
  return days;
}

export const MONTH_LINE = {
  good: 'Most of your days were good.',
  okay: 'Most of your days were okay.',
  hard: 'Most of your days were hard.',
  mixed: 'Your days went up and down.',
  early: 'After a few more check-ins, this says how your month went.',
};

/** Needs three days with a feeling before it says anything about the month. */
export function monthLine(days: Iterable<ProgressDay>): keyof typeof MONTH_LINE {
  const felt = [...days].map((d) => d.felt).filter((f): f is DayFelt => f !== null);
  if (felt.length < 3) return 'early';
  return (['hard', 'okay', 'good'] as const).find((f) => felt.filter((x) => x === f).length > felt.length / 2) ?? 'mixed';
}

/** What the person most often said helped. Only their own answers count. */
export function whatHelped(actions: MonthAction[]): string | null {
  const count = new Map<string, number>();
  actions.filter((a) => a.helped === true && a.title.trim()).forEach((a) => {
    const name = nameOf(a.title, a.source);
    count.set(name, (count.get(name) ?? 0) + 1);
  });
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** Everything done that day, each named once. A Moment is stored both as writing and as something done. */
export function didThatDay(day: ProgressDay): string[] {
  const done = day.actions.filter((a) => a.title.trim()).map((a) => nameOf(a.title, a.source));
  const moments = day.entries.filter((e) => e.moment).map((e) => nameOf(e.moment, 'moment'));
  return [...new Set([...done, ...moments])];
}
