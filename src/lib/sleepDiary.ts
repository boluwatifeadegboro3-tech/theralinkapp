/**
 * What seven nights of the sleep diary show, by fixed rules rather than AI:
 * one finding, what it can mean, and one change for the week. It never tells
 * anyone to spend less time in bed; that needs a professional.
 */
export const FALL_ASLEEP = ['Under 15 minutes', '15 to 30 minutes', '30 to 60 minutes', 'Over an hour', 'I do not know'];
export const AWAKE = ['Hardly at all', 'Under 30 minutes', '30 to 60 minutes', 'Over an hour', 'I do not know'];
export const RESTED = ['Not rested', 'A little', 'Rested'];
export const FACTORS = ['Caffeine after midday', 'Alcohol', 'A long nap', 'Phone or TV in bed', 'Worry or stress', 'A heavy late meal', 'Pain or illness'];

export interface Night {
  /** The morning it was written, YYYY-MM-DD. */
  morning: string;
  /** HH:MM */
  off: string;
  up: string;
  fall: number | null;
  awake: number | null;
  factors: number[];
  rested: number | null;
}

export type Finding =
  | { kind: 'get_up'; from: string; to: string; by: string }
  | { kind: 'factor'; factor: number }
  | { kind: 'falling_asleep' }
  | { kind: 'awake' }
  | { kind: 'unrefreshed' }
  | { kind: 'steady' };

export const NIGHTS_NEEDED = 7;

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const median = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const LONG = (answer: number | null) => answer === 2 || answer === 3;

/** The last seven nights written in the past two weeks, oldest first; one a morning. */
export function lastNights(nights: Night[], today: string): Night[] {
  const from = new Date(`${today}T12:00`);
  from.setDate(from.getDate() - 13);
  const since = `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}-${String(from.getDate()).padStart(2, '0')}`;
  const byMorning = new Map(nights.filter((n) => n.morning >= since && n.morning <= today).map((n) => [n.morning, n]));
  return [...byMorning.values()].sort((a, b) => a.morning.localeCompare(b.morning)).slice(-NIGHTS_NEEDED);
}

export function findPattern(nights: Night[]): Finding {
  const ups = nights.map((n) => minutes(n.up));
  const [first, last] = [Math.min(...ups), Math.max(...ups)];
  if (last - first >= 90) {
    return { kind: 'get_up', from: clock(first), to: clock(last), by: clock(Math.round(median(ups) / 15) * 15) };
  }
  // Something that was there on poor nights and mostly missing on the others.
  const poor = nights.filter((n) => n.rested === 0);
  const others = nights.filter((n) => n.rested !== 0);
  if (poor.length >= 2 && others.length >= 2) {
    const share = (list: Night[], f: number) => list.filter((n) => n.factors.includes(f)).length / list.length;
    // Pain or illness is not something to change; it is for a doctor.
    const best = FACTORS.map((_, f) => f).slice(0, -1)
      .filter((f) => poor.filter((n) => n.factors.includes(f)).length >= 2 && share(poor, f) - share(others, f) >= 0.5)
      .sort((a, b) => (share(poor, b) - share(others, b)) - (share(poor, a) - share(others, a)))[0];
    if (best !== undefined) return { kind: 'factor', factor: best };
  }
  if (nights.filter((n) => LONG(n.fall)).length >= 4) return { kind: 'falling_asleep' };
  if (nights.filter((n) => LONG(n.awake)).length >= 4) return { kind: 'awake' };
  if (poor.length >= 5) return { kind: 'unrefreshed' };
  return { kind: 'steady' };
}

export function readNight(data: unknown): Night | null {
  const night = (data as { state?: { night?: Night } } | null)?.state?.night;
  return night && /^\d{4}-\d\d-\d\d$/.test(night.morning) && /^\d\d:\d\d/.test(night.up) ? { ...night, factors: night.factors ?? [] } : null;
}
