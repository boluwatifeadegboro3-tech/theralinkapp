import type { RealLifeItem } from '@/hooks/useRealLifeInsights';
import { dateOfDay, dayKeyOf, didThatDay, monthLine, type ProgressDay } from '@/lib/progressMonth';

/**
 * The sentences of a person's monthly report. Fixed rules, never AI: each one
 * shows only when enough of their own entries stand behind it, and none of
 * them says that one thing caused another.
 */
type Days = Iterable<ProgressDay>;
/** Days with a feeling needed in both months before they are compared. */
const TO_COMPARE = 5;
const share = <T,>(list: T[], is: (x: T) => boolean) => (list.length ? list.filter(is).length / list.length : 0);
const feltDays = (days: Days) => [...days].filter((d) => d.felt);
const inOrder = (days: Days) => [...days].sort((a, b) => a.key.localeCompare(b.key));

export const COMPARED = { lighter: 'Hard days came less often than the month before.', harder: 'This month was harder than the month before.' };
/** How often days were hard, so a month still going on is compared fairly. */
export function comparedWithBefore(days: Days, before: Days): keyof typeof COMPARED | null {
  const [now, then] = [feltDays(days), feltDays(before)];
  if (now.length < TO_COMPARE || then.length < TO_COMPARE) return null;
  const change = share(now, (d) => d.felt === 'hard') - share(then, (d) => d.felt === 'hard');
  return change <= -0.15 ? 'lighter' : change >= 0.15 ? 'harder' : null;
}

export const SLEPT = { better: 'You slept better than the month before.', worse: 'You slept worse than the month before.' };
export function sleepChange(days: Days, before: Days): keyof typeof SLEPT | null {
  const known = (list: Days) => [...list].filter((d) => d.slept);
  const [now, then] = [known(days), known(before)];
  if (now.length < TO_COMPARE || then.length < TO_COMPARE) return null;
  const change = share(now, (d) => d.slept === 'poor') - share(then, (d) => d.slept === 'poor');
  return change <= -0.2 ? 'better' : change >= 0.2 ? 'worse' : null;
}

export const NIGHTS = { well: 'You slept well on most nights.', poor: 'You slept badly on most nights.', mixed: 'Your nights went up and down.' };
/** One sentence for a month's nights, or null before three of them are known. */
export function nightsLine(days: Days): keyof typeof NIGHTS | null {
  const known = [...days].filter((d) => d.slept);
  if (known.length < 3) return null;
  return share(known, (d) => d.slept === 'well') > 0.5 ? 'well' : share(known, (d) => d.slept === 'poor') > 0.5 ? 'poor' : 'mixed';
}

/** True when most hard days, and clearly more of them than of other days, followed a poor night. */
export function hardAfterPoorNights(days: Days): boolean {
  const known = feltDays(days).filter((d) => d.slept);
  const hard = known.filter((d) => d.felt === 'hard');
  const others = known.filter((d) => d.felt !== 'hard');
  const poor = (d: ProgressDay) => d.slept === 'poor';
  return hard.length >= 3 && others.length >= 3 && share(hard, poor) >= 2 / 3 && share(hard, poor) - share(others, poor) >= 0.25;
}

const feelingsOf = (d: ProgressDay) => new Set(d.entries.flatMap((e) => e.feelings));
function countFeelings(days: ProgressDay[]): Map<string, number> {
  const count = new Map<string, number>();
  days.forEach((d) => feelingsOf(d).forEach((f) => count.set(f, (count.get(f) ?? 0) + 1)));
  return count;
}
/** The two feelings named on the most hard days, each on at least two of them. */
export function hardFeelings(days: Days): string[] {
  return [...countFeelings([...days].filter((d) => d.felt === 'hard'))].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([f]) => f);
}
/** The feeling that was named clearly more often, and the one named clearly less often. */
export function feelingChange(days: Days, before: Days): { more: string | null; less: string | null } {
  const [now, then] = [feltDays(days), feltDays(before)];
  if (now.length < TO_COMPARE || then.length < TO_COMPARE) return { more: null, less: null };
  const [a, b] = [countFeelings(now), countFeelings(then)];
  const moved = [...new Set([...a.keys(), ...b.keys()])].map((f) => {
    const [x, y] = [a.get(f) ?? 0, b.get(f) ?? 0];
    return { f, seen: Math.max(x, y), by: x / now.length - y / then.length };
  }).filter((m) => m.seen >= 3 && Math.abs(m.by) >= 0.2).sort((p, q) => p.by - q.by);
  const [less, more] = [moved[0], moved[moved.length - 1]];
  return { more: more?.by > 0 ? more.f : null, less: less?.by < 0 ? less.f : null };
}

/** One whole sentence they wrote on a hard day. Never one that may mean danger, nor anything from a day that has one. */
export function hardDayQuote(days: Days): { words: string; day: string } | null {
  for (const d of inOrder(days).reverse()) {
    if (d.felt !== 'hard' || d.entries.some((e) => e.risk)) continue;
    const entry = d.entries.find((e) => !e.moment && e.words.length >= 15 && e.words.length <= 140 && !e.words.includes('\n'));
    if (entry) return { words: entry.words, day: d.key };
  }
  return null;
}

const plus = (key: string, days: number) => { const d = dateOfDay(key); d.setDate(d.getDate() + days); return dayKeyOf(d); };
/** After every hard day they saved something again within a week. Hard days still inside that week are left out. */
export function cameBack(days: Days, today: string): boolean {
  const keys = inOrder(days).map((d) => d.key);
  const hard = inOrder(days).filter((d) => d.felt === 'hard').map((d) => {
    const until = plus(d.key, 7);
    const back = keys.some((k) => k > d.key && k <= until);
    // Entries from the next month are not read, so its last days cannot count against anyone.
    const open = until >= today || until.slice(0, 7) !== d.key.slice(0, 7);
    return { back, open };
  }).filter((h) => h.back || !h.open);
  return hard.length > 0 && hard.every((h) => h.back);
}
export const thingsDone = (days: Days) => [...days].reduce((n, d) => n + didThatDay(d).length, 0);
export const daysWritten = (days: Days) => [...days].filter((d) => d.entries.some((e) => e.words)).length;

/** Offer a person to talk to: a mostly hard month, or words that may mean danger. */
export const offerHelp = (days: ProgressDay[]) => monthLine(days) === 'hard' || days.some((d) => d.entries.some((e) => e.risk));

/** Something from their own life that keeps coming up, from the AI reader they allowed: only when at least two of its dates fit. */
export function lifeLine(items: RealLifeItem[] | undefined, fits: (day: string) => boolean, unsafe: (text: string) => boolean): string | null {
  const item = (items ?? []).find((i) => i.kind === 'life' && new Set(i.dates.map((d) => d.slice(0, 10)).filter(fits)).size >= 2 && !unsafe(`${i.label} ${i.quote ?? ''}`));
  return item?.label ?? null;
}
