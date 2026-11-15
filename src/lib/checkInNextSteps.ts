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
  // A calming breath always comes first: it is the quickest way to settle.
  picks.push('breathe');
  if (mood <= 4) picks.push('low');
  if (t.has('sleep')) picks.push('sleep');
  if (t.has('work') || t.has('money')) picks.push('overwhelmed');
  if (t.has('people')) picks.push('lonely');
  if (t.has('health')) picks.push('body');
  if (mood >= 8) picks.push('savour');
  picks.push('ground');
  return Array.from(new Set(picks)).slice(0, 3).map((id) => STEPS[id]);
}
