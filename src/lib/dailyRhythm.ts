import { inEnglish, type Say } from '@/i18n/plain';
import { activityName } from '@/lib/activityName';
/**
 * Daily rhythm: how many of the last 7 days had a finished step, and whether
 * someone is returning after a gap. Built only from real completion dates.
 */
export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function activeDaysThisWeek(dates: string[], now = new Date()): number {
  const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 6);
  const days = new Set<string>();
  for (const iso of dates) {
    const d = new Date(iso);
    if (d >= start && d <= now) days.add(dayKey(d));
  }
  return days.size;
}

/** Days since the most recent completion before today; null when there is no history. */
export function daysAway(dates: string[], now = new Date()): number | null {
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  let latest: Date | null = null;
  for (const iso of dates) {
    const d = new Date(iso); d.setHours(0, 0, 0, 0);
    if (d < today && (!latest || d > latest)) latest = d;
  }
  if (!latest) return null;
  return Math.round((today.getTime() - latest.getTime()) / 86_400_000);
}

/** Returning after 3+ quiet days, with nothing finished yet today. */
export function isReturningAfterGap(dates: string[], now = new Date()): boolean {
  const today = dayKey(now);
  if (dates.some((iso) => dayKey(new Date(iso)) === today)) return false;
  const away = daysAway(dates, now);
  return away !== null && away >= 3;
}

export type MirrorInsight = { id: string; text: string; basis: string };

type CheckIn = { created_at: string; stress_int?: number | null; mood_int?: number | null };
type Completion = { action_title: string | null; found_helpful: boolean | null; action_source?: string | null };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * Personal patterns shown back to the person. Each needs repeated evidence:
 * a weekday needs 3+ stress ratings and the whole set 8+; a practice needs
 * 2+ "helped" answers. Below that, nothing is said.
 */
export function mirrorInsights(checkIns: CheckIn[], completions: Completion[], say: Say = inEnglish): MirrorInsight[] {
  const out: MirrorInsight[] = [];
  const rated = checkIns.filter((c) => typeof c.stress_int === 'number');
  if (rated.length >= 8) {
    const byDay = new Map<number, number[]>();
    for (const c of rated) {
      const wd = new Date(c.created_at).getDay();
      byDay.set(wd, [...(byDay.get(wd) ?? []), c.stress_int as number]);
    }
    const overall = rated.reduce((s, c) => s + (c.stress_int as number), 0) / rated.length;
    let best: { wd: number; avg: number; n: number } | null = null;
    for (const [wd, vals] of byDay) {
      if (vals.length < 3) continue;
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      if (!best || avg > best.avg) best = { wd, avg, n: vals.length };
    }
    if (best && best.avg - overall >= 1) {
      out.push({ id: 'stress-day', text: say('Your stress ratings tend to be higher on this day: {{day}}', { day: say(WEEKDAYS[best.wd]) }), basis: say('Check-ins on that day in the last 60 days: {{number}}', { number: best.n }) });
    }
  }
  const helped = new Map<string, number>();
  for (const c of completions) {
    if (c.found_helpful === true && c.action_title) {
      const name = activityName(c.action_title, c.action_source);
      helped.set(name, (helped.get(name) ?? 0) + 1);
    }
  }
  const top = [...helped.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1])[0];
  if (top) out.push({ id: 'helps', text: say('This helped you: {{activity}}', { activity: say(top[0]) }), basis: say('Times you said it helped in the last 60 days: {{number}}', { number: top[1] }) });
  return out;
}
