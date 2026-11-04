/**
 * A shared Moment reflection (check_ins.entry_type === 'moment') routinely
 * has no mood/stress recorded, unlike an ordinary check-in
 * (THERALINK_MASTER_ROADMAP.md Phase 4: "unified data structure doesn't
 * break therapist workflows"). Averaging raw mood_int values with
 * `.reduce((a, b) => a + b.mood_int, 0)` silently treats a missing value as
 * 0 (JS numeric coercion of null/undefined), the worst possible mood, and
 * skews every average down whenever one is mixed in with ordinary
 * check-ins. These helpers exclude the missing value instead.
 */

export function entriesWithNumericMood<T extends { mood_int: number | null | undefined }>(
  rows: T[],
): Array<T & { mood_int: number }> {
  return rows.filter((r): r is T & { mood_int: number } => typeof r.mood_int === 'number');
}

export function averageMood<T extends { mood_int: number | null | undefined }>(rows: T[]): number | null {
  const withMood = entriesWithNumericMood(rows);
  if (withMood.length === 0) return null;
  return withMood.reduce((sum, r) => sum + r.mood_int, 0) / withMood.length;
}
