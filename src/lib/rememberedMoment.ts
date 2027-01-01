/**
 * Thera remembering Moments. When a Moment finishes, the last thing the person
 * planned (the final written step) is kept on this device for a week, so a new
 * Thera chat can ask how it went. Only the step label and their words are kept,
 * per account, and an answered Moment is never asked about twice.
 */
const NEXT_KEY = (userId: string) => `theralink:moment-next:${userId}`;
const ANSWERED_KEY = (userId: string) => `theralink:thera-remembered:${userId}`;
const WEEK_MS = 7 * 86_400_000;

export interface MomentNextStep {
  route: string;
  title: string;
  label: string;
  text: string;
  at: number;
}

interface StepLike { kind?: string; field?: string; label: string; notAPlan?: boolean }

/** The last write step (in the order shown) that has words in it. */
export function lastWrittenStep(steps: StepLike[], answers: Record<string, string>): { label: string; text: string } | null {
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const s = steps[i];
    if (s.kind !== 'write' || !s.field || s.notAPlan) continue;
    const text = (answers[s.field] ?? '').trim();
    if (text) return { label: s.label, text: text.slice(0, 160) };
  }
  return null;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveMomentNextStep(userId: string, step: Omit<MomentNextStep, 'at'>, now = Date.now()) {
  try {
    localStorage.setItem(NEXT_KEY(userId), JSON.stringify({ ...step, at: now }));
  } catch { /* storage unavailable: Thera simply won't mention it */ }
}

/** The step from a Moment in the last week that hasn't been asked about yet. */
export function readMomentNextStep(userId: string, now = Date.now()): MomentNextStep | null {
  const step = read<MomentNextStep | null>(NEXT_KEY(userId), null);
  if (!step || typeof step.text !== 'string' || typeof step.route !== 'string' || typeof step.at !== 'number') return null;
  if (now - step.at > WEEK_MS || now < step.at) return null;
  if (read<number | null>(ANSWERED_KEY(userId), null) === step.at) return null;
  return step;
}

export function markMomentNextStepAnswered(userId: string, at: number) {
  try {
    localStorage.setItem(ANSWERED_KEY(userId), JSON.stringify(at));
  } catch { /* nothing to do */ }
}

export function clearRememberedMoments(userId: string) {
  try {
    localStorage.removeItem(NEXT_KEY(userId));
    localStorage.removeItem(ANSWERED_KEY(userId));
  } catch { /* nothing to do */ }
}
