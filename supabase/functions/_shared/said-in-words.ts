// Keeps the check-in to what the person actually said: which parts of the
// body they named, and which day their "today" and "tomorrow" belong to.

const ZONES = ['head', 'throat_chest', 'stomach', 'shoulders', 'hands', 'legs'];

const flat = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

/**
 * Body areas the model reported, kept only when it can point to the person's
 * own words for them. A feeling ("nervous") is not a body area.
 */
export function namedBodyZones(raw: unknown, answers: string[], feelings: string[] = []): string[] {
  if (!Array.isArray(raw)) return [];
  const said = answers.map(flat);
  const felt = new Set(feelings.map(flat));
  const out: string[] = [];
  for (const item of raw) {
    const zone = typeof item?.zone === 'string' ? item.zone.trim().toLowerCase() : '';
    const words = typeof item?.words === 'string' ? flat(item.words) : '';
    if (!ZONES.includes(zone) || words.length < 1 || felt.has(words)) continue;
    if (said.some((s) => s.includes(words)) && !out.includes(zone)) out.push(zone);
  }
  return out;
}

const validZone = (tz: unknown): string => {
  if (typeof tz !== 'string' || !tz.trim() || tz.length > 60) return 'UTC';
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
};

/** The date where the person is, as a day count, so days can be compared. */
function dayNumber(at: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(at);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(n('year'), n('month') - 1, n('day')) / 86400000;
}

const nameOf = (day: number) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date(day * 86400000)).replace(',', '');

/** "Sunday 27 December", where the person is. */
export function dayName(at: Date, timezone: unknown): string {
  return nameOf(dayNumber(at, validZone(timezone)));
}

/** Says when something was written, and what "tomorrow" in it means. */
export function whenSaid(iso: unknown, timezone: unknown, now = new Date()): string {
  const at = new Date(typeof iso === 'string' ? iso : NaN);
  if (Number.isNaN(at.getTime())) return 'day unknown';
  const tz = validZone(timezone);
  const day = dayNumber(at, tz);
  const ago = dayNumber(now, tz) - day;
  const when = ago <= 0 ? 'today' : ago === 1 ? 'yesterday' : `${ago} days ago`;
  return `written ${when}, ${nameOf(day)}; "tomorrow" in it means ${nameOf(day + 1)}`;
}

export const DAY_RULE =
  `Words like "today", "tonight" and "tomorrow" count from the day they were written, which is given next to them. Work out the real day before you mention an event. Something they said is tomorrow has not happened yet: never call it today's. If the day is not clear, name the event without a day.`;

/** True when a line tells someone their body is tense, which only they can know. */
export function claimsBodyTension(text: string): boolean {
  return /\b(your|the) (body|chest|stomach|throat|shoulders?|jaw|neck|hands|legs|head)\b/i.test(text) &&
    /\b(tense|tension|tight|tightness|holding|clenched|heavy|racing|knots?|knotted)\b/i.test(text);
}
