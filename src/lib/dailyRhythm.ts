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
