/**
 * Evening wind-down options (8pm–4am). Always three short options; the first
 * is chosen only from what today's check-in recorded. Deterministic, no AI,
 * no guessed causes. No check-in → the default sleep-first order.
 */
export type EveningOptionId = 'sleep' | 'worry' | 'body' | 'compassion';

export interface EveningOption { id: EveningOptionId; route: string; minutes: number; title: string; body: string }

export const EVENING_OPTIONS: Record<EveningOptionId, EveningOption> = {
  sleep: { id: 'sleep', route: '/moments/cant-sleep', minutes: 3, title: 'Settle for sleep', body: 'Slow your breathing and let the day go' },
  worry: { id: 'worry', route: '/journal/new?prompt=One%20thing%20I%20can%20put%20down%20for%20tonight%20is%E2%80%A6&returnTo=%2Fdashboard', minutes: 1, title: 'Put one worry down', body: 'Write a single sentence, then close it for tonight' },
  body: { id: 'body', route: '/moments/ground', minutes: 2, title: 'Ease your body', body: 'A short body check to release tension' },
  compassion: { id: 'compassion', route: '/moments/low', minutes: 3, title: 'A kind pause', body: 'A gentle moment for a heavier day' },
};

export type EveningLead = 'mind' | 'body' | 'low' | 'default';

export interface TodayCheckInSignal {
  mood_int?: number | null;
  stress_int?: number | null;
  feeling_tags?: string[] | null;
}

const MIND = ['anx', 'worr', 'racing', 'overthink', 'panic', 'nervous', 'stress'];
const BODY = ['tense', 'tension', 'tired', 'exhaust', 'drained', 'restless', 'pain', 'body'];
const LOW = ['sad', 'low', 'lonely', 'down', 'hopeless', 'empty', 'numb', 'grief'];
const has = (tags: string[], keys: string[]) => tags.some((t) => keys.some((k) => t.includes(k)));

export function eveningLead(checkIn: TodayCheckInSignal | null | undefined): EveningLead {
  if (!checkIn) return 'default';
  const tags = (checkIn.feeling_tags ?? []).map((t) => t.toLowerCase());
  if (has(tags, MIND)) return 'mind';
  if (has(tags, BODY)) return 'body';
  if (has(tags, LOW)) return 'low';
  if (typeof checkIn.mood_int === 'number' && checkIn.mood_int <= 3) return 'low';
  if (typeof checkIn.stress_int === 'number' && checkIn.stress_int >= 7) return 'mind';
  return 'default';
}

const ORDER: Record<EveningLead, EveningOptionId[]> = {
  mind: ['worry', 'sleep', 'body'],
  body: ['body', 'sleep', 'worry'],
  low: ['compassion', 'sleep', 'worry'],
  default: ['sleep', 'worry', 'body'],
};

export function eveningOptions(checkIn: TodayCheckInSignal | null | undefined): EveningOption[] {
  return ORDER[eveningLead(checkIn)].map((id) => ({ ...EVENING_OPTIONS[id], route: `/ritual/evening?pause=${id}` }));
}

/* One finished option is enough for tonight; remembered per person per evening. */
const eveningKey = (userId: string, now: Date) => {
  const d = new Date(now);
  if (d.getHours() < 4) d.setDate(d.getDate() - 1); // after midnight still counts as last evening
  return `theralink:evening-done:${userId}:${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
export function isEveningDone(userId: string, now = new Date()) {
  try { return localStorage.getItem(eveningKey(userId, now)) === '1'; } catch { return false; }
}
export function markEveningDone(userId: string, now = new Date()) {
  try { localStorage.setItem(eveningKey(userId, now), '1'); } catch { /* storage blocked */ }
}
