/**
 * Streak shield: one free "pass" every 14 days.
 * Stored in localStorage as a timestamp of the last used shield.
 * Logic: a missed day is forgiven if the user hasn't used a shield in the last 14 days
 * AND they check in the day after missing (i.e., their gap is exactly 2 days).
 */

const SHIELD_KEY = 'streak_shield_last_used';
const SHIELD_COOLDOWN_DAYS = 14;

function toUTCDateStr(d: Date): string {
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

export function getShieldLastUsed(): Date | null {
  try {
    const stored = localStorage.getItem(SHIELD_KEY);
    if (!stored) return null;
    return new Date(stored);
  } catch {
    return null;
  }
}

export function isShieldAvailable(): boolean {
  const lastUsed = getShieldLastUsed();
  if (!lastUsed) return true;
  const daysSince = (Date.now() - lastUsed.getTime()) / (1000 * 60 * 60 * 24);
  return daysSince >= SHIELD_COOLDOWN_DAYS;
}

export function getDaysUntilNextShield(): number {
  const lastUsed = getShieldLastUsed();
  if (!lastUsed) return 0;
  const daysSince = (Date.now() - lastUsed.getTime()) / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.ceil(SHIELD_COOLDOWN_DAYS - daysSince));
}

export function useShield(): void {
  try {
    localStorage.setItem(SHIELD_KEY, new Date().toISOString());
  } catch {
    // ignore
  }
}

/**
 * Calculate streak with optional shield protection.
 * If the user missed exactly 1 day (2-day gap) and shield is available, the streak is preserved and the shield is consumed.
 */
export function calculateStreakWithShield(checkIns: { created_at: string }[]): {
  streak: number;
  shieldUsed: boolean;
  shieldAvailable: boolean;
} {
  if (checkIns.length === 0) return { streak: 0, shieldUsed: false, shieldAvailable: isShieldAvailable() };

  const dates = checkIns.map(c => toUTCDateStr(new Date(c.created_at)));
  const uniqueDates = [...new Set(dates)].sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  if (uniqueDates.length === 0) return { streak: 0, shieldUsed: false, shieldAvailable: isShieldAvailable() };

  const today = new Date();
  const todayStr = toUTCDateStr(today);
  const yesterdayDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 1));
  const yesterdayStr = toUTCDateStr(yesterdayDate);
  const twoDaysAgoDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 2));
  const twoDaysAgoStr = toUTCDateStr(twoDaysAgoDate);

  const mostRecentStr = uniqueDates[0];
  const shieldAvailable = isShieldAvailable();
  let shieldUsed = false;

  // Normal streak alive check
  if (mostRecentStr !== todayStr && mostRecentStr !== yesterdayStr) {
    // Check if shield can rescue: user's last check in was 2 days ago (skipped yesterday)
    if (shieldAvailable && mostRecentStr === twoDaysAgoStr) {
      // Activate shield
      useShield();
      shieldUsed = true;
    } else {
      return { streak: 0, shieldUsed: false, shieldAvailable };
    }
  }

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

  return { streak, shieldUsed, shieldAvailable: shieldUsed ? false : shieldAvailable };
}
