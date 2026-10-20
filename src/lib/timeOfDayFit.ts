/**
 * A plan made in the morning can still be on screen in the afternoon. Steps
 * tied to a part of the day that has already passed ("during breakfast",
 * "this morning") are hidden instead of shown at the wrong time.
 */
const MORNING = /\b(breakfast|this morning|morning coffee|when you wake|after (you )?wak(e|ing)|first thing|before work|before school|morning commute)\b/i;
const AFTERNOON = /\b(lunch|lunchtime|this afternoon|midday|mid-day)\b/i;

export type DayPart = 'morning' | 'afternoon' | 'evening';

export function dayPartFor(hour: number): DayPart {
  return hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
}

export function isPastItsTime(text: string, hour: number): boolean {
  if (hour >= 12 && MORNING.test(text)) return true;
  if (hour >= 17 && AFTERNOON.test(text)) return true;
  return false;
}

export function fitsNow<T extends { title: string; body?: string | null; status?: string | null }>(
  items: T[],
  hour = new Date().getHours(),
): T[] {
  return items.filter((r) => r.status === 'completed' || !isPastItsTime(`${r.title} ${r.body ?? ''}`, hour));
}
