// Smarter daily reminders, kept pure so they can be tested.
//
// 1. Timing: someone who never picked a reminder time gets nudged a little
//    before the time they usually check in (from the last three weeks),
//    instead of a fixed 9:00. A time they chose themselves always wins.
// 2. Going quiet: after three days with no check-in, reminders stop and come
//    back at most once a week, so an ignored nudge never turns into nagging.

/** Minute of the day in their time zone (same as push.ts, kept here so this file has no imports). */
function localMinuteOfDay(timezone: string | null | undefined, at: Date): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "numeric", hour12: false, timeZone: timezone || "UTC" }).formatToParts(at);
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    return (hour % 24) * 60 + minute;
  } catch {
    return at.getUTCHours() * 60 + at.getUTCMinutes();
  }
}

const DAY = 24 * 3600 * 1000;

/** "HH:MM" about 30 minutes before their usual check-in time, or null with too little to go on. */
export function usualReminderTime(createdAts: string[], timezone: string | null | undefined, minEntries = 5): string | null {
  if (createdAts.length < minEntries) return null;
  const minutes = createdAts.map((c) => localMinuteOfDay(timezone, new Date(c))).sort((a, b) => a - b);
  const median = minutes[Math.floor(minutes.length / 2)];
  // Never earlier than 07:00 or later than 21:30: no night-time nudges.
  const target = Math.min(21 * 60 + 30, Math.max(7 * 60, median - 30));
  const rounded = Math.floor(target / 5) * 5;
  return `${String(Math.floor(rounded / 60)).padStart(2, "0")}:${String(rounded % 60).padStart(2, "0")}`;
}

/** True when the daily reminder should be skipped because recent ones were ignored. */
export function shouldStayQuiet(lastCheckInAt: string | null, lastReminderAt: string | null, now = new Date()): boolean {
  if (!lastReminderAt) return false;
  const sinceCheckIn = lastCheckInAt ? now.getTime() - new Date(lastCheckInAt).getTime() : Infinity;
  if (sinceCheckIn < 3 * DAY) return false;
  return now.getTime() - new Date(lastReminderAt).getTime() < 7 * DAY;
}

/** How far back a sent reminder counts as today's, so a catch-up run never repeats it. */
export const REMINDER_REPEAT_GUARD_MINUTES = 30;

/**
 * True from a chosen time ("HH:MM") until 20 minutes after it, on five-minute
 * steps. The timer runs every five minutes and a run can be lost, so the later
 * runs catch up. Callers must check that nothing went out in the last
 * REMINDER_REPEAT_GUARD_MINUTES. It never carries on past midnight.
 */
export function reminderIsDue(time: string | null | undefined, timezone: string | null | undefined, now = new Date()): boolean {
  const match = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  if (!match) return false;
  const start = Math.floor((Number(match[1]) * 60 + Number(match[2])) / 5) * 5;
  const late = localMinuteOfDay(timezone, now) - start;
  return late >= 0 && late < 20;
}
