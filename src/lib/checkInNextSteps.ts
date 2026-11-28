/**
 * Up to three short, body-first next steps after a quick check-in, chosen
 * only from what the person just told us (their mood and what's on their
 * mind). Deterministic: no AI, no guessed causes. Each step opens a real
 * in-app exercise that takes about two minutes or less.
 */
export type NextStepId =
  | 'breathe' | 'ground' | 'low' | 'sleep' | 'overwhelmed' | 'lonely' | 'body' | 'savour';

export interface NextStep {
  id: NextStepId;
  route: string;
  minutes: number;
}

const STEPS: Record<NextStepId, NextStep> = {
  breathe: { id: 'breathe', route: '/emergency-calm?start=breathing', minutes: 2 },
  ground: { id: 'ground', route: '/emergency-calm?start=grounding', minutes: 2 },
  low: { id: 'low', route: '/moments/low', minutes: 3 },
  sleep: { id: 'sleep', route: '/moments/cant-sleep', minutes: 3 },
  overwhelmed: { id: 'overwhelmed', route: '/moments/overwhelmed', minutes: 3 },
  lonely: { id: 'lonely', route: '/moments/lonely', minutes: 3 },
  body: { id: 'body', route: '/moments/ground', minutes: 2 },
  savour: { id: 'savour', route: '/journal/new?prompt=What%20helped%20today%3F&returnTo=%2Fdashboard', minutes: 1 },
};

/** Topics use the quick check-in's canonical English values (any case). */
export function nextStepsAfterCheckIn(mood: number, topics: string[]): NextStep[] {
  const t = new Set(topics.map((x) => x.toLowerCase().replace(/_/g, ' ')));
  const picks: NextStepId[] = [];
  // A good or calm day is not a problem to fix. Topics alone do not prove distress.
  if (mood >= 7) return [STEPS.savour];
  if (mood <= 4) picks.push('low');
  if (t.has('sleep')) picks.push('sleep');
  if (t.has('work') || t.has('money')) picks.push('overwhelmed');
  if (t.has('people')) picks.push('lonely');
  if (t.has('health')) picks.push('body');
  if (picks.length === 0 && mood <= 4) picks.push('ground');
  if (picks.length === 0) picks.push('savour');
  return Array.from(new Set(picks)).slice(0, 3).map((id) => STEPS[id]);
}

/* Steps offered after today's quick check-in stay on the dashboard until the
 * person dismisses them, even after opening one and coming back. */
const keyFor = (userId: string, day = new Date().toISOString().slice(0, 10)) =>
  `theralink:quick-checkin-next:${userId}:${day}`;
export const NEXT_STEPS_EVENT = 'theralink:quick-checkin-next';

export interface StoredNextSteps { steps: NextStep[]; started: NextStepId[] }

export function readNextSteps(userId: string): StoredNextSteps | null {
  try {
    const raw = sessionStorage.getItem(keyFor(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.steps) ? { steps: parsed.steps, started: parsed.started ?? [] } : null;
  } catch { return null; }
}

export function writeNextSteps(userId: string, value: StoredNextSteps | null) {
  try {
    if (value) sessionStorage.setItem(keyFor(userId), JSON.stringify(value));
    else sessionStorage.removeItem(keyFor(userId));
    window.dispatchEvent(new CustomEvent(NEXT_STEPS_EVENT));
  } catch { /* storage blocked */ }
}

export function markNextStepStarted(userId: string, id: NextStepId) {
  const cur = readNextSteps(userId);
  if (!cur || cur.started.includes(id)) return;
  writeNextSteps(userId, { ...cur, started: [...cur.started, id] });
}

/** Evening (8pm–4am local) wind-down options. */
export function isEveningHour(hour: number) { return hour >= 20 || hour < 4; }
