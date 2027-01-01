import { dateLanguage } from '@/lib/dateFormat';
import { activityName } from '@/lib/activityName';

/** Fixed rules behind the Progress month: how a day felt, and one plain line about the month. Never AI, never a number shown. */
export type DayFelt = 'good' | 'okay' | 'hard';

export type Slept = 'well' | 'okay' | 'poor';

export interface MonthEntry { id: string; at: string; mood: number | null; feelings: string[]; words: string; moment: string | null;
  /** Last night, as rated that day: 1 to 5. */ sleep?: number | null;
  kind?: 'check_in' | 'journal' | 'moment' | 'reflection' | 'evening_ritual';
  title?: string | null;
  /** Each question with what they answered, when it was kept. */ turns?: { question: string; answer: string }[];
  /** What they wrote about what set it off. */ trigger?: string | null;
  /** How they said they felt afterwards: better, same or worse. */ after?: string | null;
  /** Their words may mean they are in danger. */ risk?: boolean }
export interface MonthAction { id: string; at: string; title: string; source: string | null; helped: boolean | null; route?: string | null; /** What they wrote about it. */ said?: string | null }
export interface ProgressDay { key: string; felt: DayFelt | null; slept?: Slept | null; entries: MonthEntry[]; actions: MonthAction[] }

/** The activity's name, without the quote marks it carries inside a sentence. */
export const nameOf = (title: string | null, source: string | null) => activityName(title, source).replace(/^"([^"]*)"$/, '$1');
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
/** "December", with the year once it is not this one. */
export function monthName(month: string, now: Date): string {
  return new Date(`${month}-01T12:00:00`).toLocaleDateString(dateLanguage(), month.slice(0, 4) === String(now.getFullYear()) ? { month: 'long' } : { month: 'long', year: 'numeric' });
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

/** The night before, from the last answer given that day. The same cut-offs as "Sleep and mood". */
function sleptOf(entries: MonthEntry[]): Slept | null {
  const rated = entries.map((e) => e.sleep).filter((n): n is number => typeof n === 'number').pop();
  return rated === undefined ? null : rated >= 4 ? 'well' : rated >= 3 ? 'okay' : 'poor';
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
  days.forEach((d) => { d.felt = feltOf(d.entries.map((e) => e.mood).filter((m): m is number => m !== null)); d.slept = sleptOf(d.entries); });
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

export interface Helped { name: string; times: number; route: string | null }
/** What the person most often said helped. Only their own answers count. */
export function whatHelped(actions: MonthAction[]): Helped | null {
  const all = new Map<string, Helped>();
  actions.filter((a) => a.helped === true && a.title.trim()).forEach((a) => {
    const name = nameOf(a.title, a.source);
    const seen = all.get(name);
    const route = a.route && /^\/(?!\/)/.test(a.route) ? a.route : null;
    all.set(name, { name, times: (seen?.times ?? 0) + 1, route: route ?? seen?.route ?? null });
  });
  return [...all.values()].sort((a, b) => b.times - a.times)[0] ?? null;
}

/** Everything done that day, each named once. A Moment is stored both as writing and as something done. */
export function didThatDay(day: ProgressDay): { name: string; helped: boolean }[] {
  const did = new Map<string, boolean>();
  day.actions.filter((a) => a.title.trim()).forEach((a) => {
    const name = nameOf(a.title, a.source);
    did.set(name, !!did.get(name) || a.helped === true);
  });
  day.entries.filter((e) => e.moment).forEach((e) => { const name = nameOf(e.moment, 'moment'); did.set(name, !!did.get(name)); });
  return [...did].map(([name, helped]) => ({ name, helped }));
}

export type DayItem = { at: string; entry: MonthEntry; action?: undefined } | { at: string; entry?: undefined; action: MonthAction & { name: string } };
/** The day as it happened, first thing first. A Moment is stored as writing and as something done; the writing says more, so it is shown once, as that. */
export function dayInOrder(day: ProgressDay): DayItem[] {
  const moments = new Set(day.entries.filter((e) => e.moment).map((e) => nameOf(e.moment, 'moment')));
  const actions = day.actions.filter((a) => a.title.trim()).map((a) => ({ ...a, name: nameOf(a.title, a.source) })).filter((a) => !moments.has(a.name));
  return [
    ...day.entries.map((entry) => ({ at: entry.at, entry })),
    ...actions.map((action) => ({ at: action.at, action })),
  ].sort((a, b) => +new Date(a.at) - +new Date(b.at));
}
