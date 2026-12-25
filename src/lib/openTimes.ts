import { zonedWallTimeToUtc } from '@/lib/timezone';

/**
 * How long before it starts a session can still be asked for. Same-day times
 * are offered, but the therapist needs a moment to see the request and answer.
 */
export const MIN_NOTICE_MS = 2 * 3600_000;
/** Cancelling closer than this keeps the fee (see cancellationPolicy). */
const FREE_CANCEL_MS = 24 * 3600_000;
const DAYS_AHEAD = 14;

/** Therapists can type their time zone, so an unknown one must not break booking. */
export function validTimeZone(timeZone: string | null | undefined): string | null {
  if (!timeZone) return null;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return timeZone;
  } catch {
    return null;
  }
}

export interface WeeklySlot { id: string; day_of_week: number; start_time: string }
export interface OpenTime<S extends WeeklySlot> { slot: S; start: Date }

/** Real start times of a therapist's weekly slots, today included, soonest first. */
export function nextOpenTimes<S extends WeeklySlot>(
  slots: S[],
  timeZone: string | null | undefined,
  { now = new Date(), isTaken = () => false, max = 8 }: { now?: Date; isTaken?: (start: Date) => boolean; max?: number } = {},
): OpenTime<S>[] {
  const zone = validTimeZone(timeZone);
  const out: OpenTime<S>[] = [];
  // From yesterday: the therapist's calendar day can be behind the client's.
  for (let i = -1; i <= DAYS_AHEAD; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    for (const slot of slots) {
      if (slot.day_of_week !== day.getDay()) continue;
      // The slot's HH:mm is the therapist's wall clock, not the client's.
      const [h, m] = slot.start_time.split(':').map(Number);
      const start = zone
        ? zonedWallTimeToUtc(day, h, m, zone)
        : new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
      if (start.getTime() < now.getTime() + MIN_NOTICE_MS || isTaken(start)) continue;
      out.push({ slot, start });
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, max);
}

/** True when an accepted session at this time could no longer be cancelled for a refund. */
export const tooSoonToRefund = (start: Date, now: Date = new Date()): boolean =>
  start.getTime() - now.getTime() < FREE_CANCEL_MS;
