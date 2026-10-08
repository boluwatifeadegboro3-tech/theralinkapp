/**
 * Streak shield: one free "pass" every 14 days.
 * Stored in localStorage as the timestamp a shield was last used, plus the
 * specific check-in date it rescued. The date is what makes consumption
 * idempotent: this module's calculation is called from multiple places
 * (Dashboard, the Progress page's useCheckInStreak) and can re-run many
 * times — on every render, on every refetch — while the same gap is still
 * "active" (the user hasn't checked in yet today). Without recording which
 * gap was already rescued, every one of those calls would re-consume the
 * shield and keep pushing its 14-day cooldown into the future.
 */

const SHIELD_KEY = 'streak_shield_last_used';
const SHIELD_COOLDOWN_DAYS = 14;

function toUTCDateStr(d: Date): string {
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

interface ShieldRecord { usedAt: string; rescuedDate: string }

function readShieldRecord(): ShieldRecord | null {
  try {
    const stored = localStorage.getItem(SHIELD_KEY);
    if (!stored) return null;
    // Back-compat: earlier versions stored a bare ISO timestamp string with
    // no rescuedDate. Treat that as "used, but for an unknown gap" so it
    // still respects the cooldown without crashing on parse.
    if (stored[0] !== '{') return { usedAt: stored, rescuedDate: '' };
    const parsed = JSON.parse(stored);
    if (parsed && typeof parsed.usedAt === 'string') return parsed as ShieldRecord;
    return null;
  } catch {
    return null;
  }
}

export function getShieldLastUsed(): Date | null {
  const record = readShieldRecord();
  if (!record) return null;
  const d = new Date(record.usedAt);
  return Number.isNaN(d.getTime()) ? null : d;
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

/** Consumes the shield for a specific rescued date, unless it was already consumed for that same date. */
function consumeShieldForDate(rescuedDate: string): void {
  try {
    const existing = readShieldRecord();
    if (existing && existing.rescuedDate === rescuedDate) return;
    localStorage.setItem(SHIELD_KEY, JSON.stringify({ usedAt: new Date().toISOString(), rescuedDate }));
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
  const existingRecord = readShieldRecord();
  const alreadyRescuedThisGap = existingRecord?.rescuedDate === mostRecentStr;
  const shieldAvailable = isShieldAvailable() || alreadyRescuedThisGap;
  let shieldUsed = false;

  // Normal streak alive check
  if (mostRecentStr !== todayStr && mostRecentStr !== yesterdayStr) {
    // Check if shield can rescue: user's last check in was 2 days ago (skipped yesterday)
    if (shieldAvailable && mostRecentStr === twoDaysAgoStr) {
      // Activate shield (a no-op write if this exact gap already consumed it)
      consumeShieldForDate(mostRecentStr);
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
