/**
 * Calculate consecutive check-in streak from an array of check-ins.
 * Expects check-ins sorted by created_at ascending.
 */
export function calculateStreak(checkIns: { created_at: string }[]): number {
  if (checkIns.length === 0) return 0;

  const dates = checkIns.map(c => new Date(c.created_at).toDateString());
  const uniqueDates = [...new Set(dates)].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  if (uniqueDates.length === 0) return 0;

  // Check if the most recent date is today or yesterday — otherwise streak is broken
  const mostRecent = new Date(uniqueDates[0]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  mostRecent.setHours(0, 0, 0, 0);
  const daysSinceLast = Math.floor(
    (today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSinceLast > 1) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const current = new Date(uniqueDates[i - 1]);
    const previous = new Date(uniqueDates[i]);
    const diffDays = Math.floor(
      (current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24)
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
 * Accepts toDateString() formatted strings.
 */
export function calculateGeneralStreak(dateStrings: string[]): number {
  if (dateStrings.length === 0) return 0;

  const sorted = [...dateStrings].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  const mostRecent = new Date(sorted[0]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  mostRecent.setHours(0, 0, 0, 0);
  const daysSinceLast = Math.floor(
    (today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSinceLast > 1) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const current = new Date(sorted[i - 1]);
    const previous = new Date(sorted[i]);
    const diffDays = Math.floor(
      (current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
