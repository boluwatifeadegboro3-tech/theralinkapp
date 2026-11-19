/**
 * A plan made in the morning can still be on screen in the afternoon. Steps
 * tied to a part of the day that has already passed ("during breakfast",
 * "this morning") are hidden instead of shown at the wrong time.
 */
const MORNING = /\b(breakfast|this morning|morning coffee|when you wake|after (you )?wak(e|ing)|first thing|before work|before school|morning commute)\b/i;
// Steps written for the middle of the night ("awake at 4am", "lie still in the
// dark") stop making sense once the day starts.
const OVERNIGHT = /\b(at [1-5] ?(am|a\.m\.)|[1-5] ?am\b|middle of the night|lie (still )?in the dark|awake right now|can'?t sleep right now|back to sleep|still awake)/i;
const EVENING = /\b(before bed|bedtime|tonight|this evening|wind[- ]down|lights out)\b/i;
const AFTERNOON = /\b(lunch|lunchtime|this afternoon|midday|mid-day)\b/i;

/**
 * The day restarts at 4am, the same hour the evening wind-down card on the
 * dashboard hands back to Today's Focus, so the label, the greeting and the
 * step order all agree with the clock.
 */
export const DAY_STARTS = 4;

export type DayPart = 'morning' | 'afternoon' | 'evening';

export function dayPartFor(hour: number): DayPart {
  return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
}

export function isPastItsTime(text: string, hour: number): boolean {
  if (hour >= 12 && MORNING.test(text)) return true;
  if ((hour >= 17 || hour < 6) && AFTERNOON.test(text)) return true;
  if (hour >= 6 && OVERNIGHT.test(text)) return true;
  // Bedtime steps belong to tonight, not to the morning: hidden from 4am
  // (when the evening wind-down card hands back to Today's Focus) until noon.
  if (hour >= DAY_STARTS && hour < 12 && EVENING.test(text)) return true;
  return false;
}

export function fitsNow<T extends { title: string; body?: string | null; status?: string | null }>(
  items: T[],
  hour = new Date().getHours(),
): T[] {
  return items.filter((r) => r.status === 'completed' || !isPastItsTime(`${r.title} ${r.body ?? ''}`, hour));
}

/** Which plan slots belong to the part of the day it is now. */
export function slotsForHour(hour: number): string[] {
  if (hour >= 17 || hour < DAY_STARTS) return ['tonight'];
  if (hour >= 12) return ['this_afternoon', 'later_today'];
  return ['right_now', 'later_today'];
}

/** Steps for the current part of the day first, the rest after, order kept otherwise. */
export function orderForNow<T extends { slot?: string | null }>(items: T[], hour = new Date().getHours()): T[] {
  const now = slotsForHour(hour);
  const rank = (r: T) => (r.slot && now.includes(r.slot) ? 0 : 1);
  return items.map((r, i) => ({ r, i })).sort((a, b) => rank(a.r) - rank(b.r) || a.i - b.i).map((x) => x.r);
}

export function dayPartLabel(hour: number): string {
  if (hour < DAY_STARTS) return 'Tonight';
  return hour >= 17 ? 'This evening' : hour >= 12 ? 'This afternoon' : 'This morning';
}
