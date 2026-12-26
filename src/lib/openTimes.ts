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

/** A session, and how often one can start inside a longer block such as 9:00 to 17:00. */
const SESSION_MIN = 50;
const STEP_MIN = 60;

export interface WeeklySlot { id: string; day_of_week: number; start_time: string; end_time?: string | null }
export interface OpenTime<S extends WeeklySlot> { slot: S; start: Date }

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Every start inside a block: on the hour from its start, while a whole session still fits. */
function startsIn(slot: WeeklySlot): number[] {
  const first = minutesOf(slot.start_time);
  const end = slot.end_time ? minutesOf(slot.end_time) : first;
  const starts = [first]; // a block shorter than a session still offers its start
  for (let m = first + STEP_MIN; m + SESSION_MIN <= end; m += STEP_MIN) starts.push(m);
  return starts;
}

/** Real start times inside a therapist's weekly blocks, today included, soonest first. */
export function nextOpenTimes<S extends WeeklySlot>(
  slots: S[],
  timeZone: string | null | undefined,
  { now = new Date(), isTaken = () => false }: { now?: Date; isTaken?: (start: Date) => boolean } = {},
): OpenTime<S>[] {
  const zone = validTimeZone(timeZone);
  const out = new Map<number, OpenTime<S>>();
  // From yesterday: the therapist's calendar day can be behind the client's.
  for (let i = -1; i <= DAYS_AHEAD; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    for (const slot of slots) {
      if (slot.day_of_week !== day.getDay()) continue;
      // The slot's HH:mm is the therapist's wall clock, not the client's.
      for (const minute of startsIn(slot)) {
        const h = Math.floor(minute / 60);
        const m = minute % 60;
        const start = zone
          ? zonedWallTimeToUtc(day, h, m, zone)
          : new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
        if (start.getTime() < now.getTime() + MIN_NOTICE_MS || isTaken(start)) continue;
        out.set(start.getTime(), { slot, start }); // blocks that overlap offer a time once
      }
    }
  }
  return [...out.values()].sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** True when an accepted session at this time could no longer be cancelled for a refund. */
export const tooSoonToRefund = (start: Date, now: Date = new Date()): boolean =>
  start.getTime() - now.getTime() < FREE_CANCEL_MS;

export type OwnState = 'booked' | 'requested';
export interface DayTime { start: Date; state?: OwnState }

/**
 * The days to choose from, with the client's own sessions and requests kept in
 * place and marked. Without this a time vanished once it was booked, so a
 * second booking on the same day looked as if it had not worked.
 */
export function bookingDays<S extends WeeklySlot>(open: OpenTime<S>[], own: { start: Date; state: OwnState }[], now: Date = new Date()): { key: string; times: DayTime[] }[] {
  const last = now.getTime() + (DAYS_AHEAD + 1) * 24 * 3600_000;
  const times = new Map<number, DayTime>(open.map(({ start }) => [start.getTime(), { start }]));
  for (const mine of own) {
    const at = mine.start.getTime();
    if (at > now.getTime() && at <= last) times.set(at, mine);
  }
  const days = new Map<string, DayTime[]>();
  for (const time of [...times.values()].sort((a, b) => a.start.getTime() - b.start.getTime())) {
    const key = time.start.toDateString();
    days.set(key, [...(days.get(key) ?? []), time]);
  }
  return [...days].map(([key, list]) => ({ key, times: list }));
}
