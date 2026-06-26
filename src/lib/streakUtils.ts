/**
 * Normalise a Date to a UTC-based date string (YYYY-M-D) to avoid
 * timezone-boundary false streak resets.
 */
function toUTCDateStr(d: Date): string {
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

/**
 * Calculate consecutive check in streak from an array of check ins.
 * Expects check ins sorted by created_at ascending.
 */
export function calculateStreak(checkIns: { created_at: string }[]): number {
  if (checkIns.length === 0) return 0;

  const dates = checkIns.map(c => toUTCDateStr(new Date(c.created_at)));
  const uniqueDates = [...new Set(dates)].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  if (uniqueDates.length === 0) return 0;

  const mostRecent = new Date(uniqueDates[0]);
  const today = new Date();

  const todayStr = toUTCDateStr(today);
  const yesterdayDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 1));
  const yesterdayStr = toUTCDateStr(yesterdayDate);
  const mostRecentStr = toUTCDateStr(mostRecent);

  // Streak is alive only if last activity was today or yesterday
  if (mostRecentStr !== todayStr && mostRecentStr !== yesterdayStr) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const current = new Date(uniqueDates[i - 1]);
    const previous = new Date(uniqueDates[i]);
    const diffDays = Math.round(
      (Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), current.getUTCDate()) -
       Date.UTC(previous.getUTCFullYear(), previous.getUTCMonth(), previous.getUTCDate())) /
      (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getStreakMilestone(streak: number): string | null {
  if (streak >= 60) return '60-day';
  if (streak >= 30) return '30-day';
  if (streak >= 14) return '14-day';
  if (streak >= 7) return '7-day';
  return null;
}

/**
 * Calculate general streak from an array of date strings (already deduplicated).
 * Accepts toUTCDateStr() formatted strings OR ISO strings.
 */
export function calculateGeneralStreak(dateStrings: string[]): number {
  if (dateStrings.length === 0) return 0;

  const sorted = [...dateStrings]
    .map(s => toUTCDateStr(new Date(s)))
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const unique = [...new Set(sorted)];

  const today = new Date();
  const todayStr = toUTCDateStr(today);
  const yesterdayDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 1));
  const yesterdayStr = toUTCDateStr(yesterdayDate);

  if (unique[0] !== todayStr && unique[0] !== yesterdayStr) return 0;

  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    const current = new Date(unique[i - 1]);
    const previous = new Date(unique[i]);
    const diffDays = Math.round(
      (Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), current.getUTCDate()) -
       Date.UTC(previous.getUTCFullYear(), previous.getUTCMonth(), previous.getUTCDate())) /
      (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
