/**
 * Lets someone open several of today's Focus steps back-to-back without
 * being asked "how are you feeling now?" after each one — that question
 * (MomentReflection) is deferred until every step opened this way is
 * done. Session-scoped: a step opened straight from the Moments grid, a
 * notification, or a bookmark was never part of a sequence and behaves
 * exactly as before.
 */
const KEY = 'theralink_right_now_sequence';
// Long enough to work through a handful of steps in one sitting, short
// enough that a sequence started yesterday can't resurface today.
const TTL_MS = 2 * 60 * 60 * 1000;

export interface RightNowStep {
  id: string;
  route: string;
}

interface StoredSequence {
  steps: RightNowStep[];
  startedAt: number;
}

function readSequence(): StoredSequence | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSequence;
    if (!parsed?.steps?.length || Date.now() - parsed.startedAt > TTL_MS) {
      sessionStorage.removeItem(KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSequence(steps: RightNowStep[], startedAt: number) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ steps, startedAt }));
  } catch { /* storage blocked — sequencing just won't engage, the normal per-page flow still works */ }
}

export function clearRightNowSequence() {
  try { sessionStorage.removeItem(KEY); } catch { /* noop */ }
}

/**
 * Appends the sequence marker a step's route needs so the page it opens
 * can find itself in the stored sequence later.
 */
export function withRightNowMarker(route: string, stepId: string): string {
  const sep = route.includes('?') ? '&' : '?';
  return `${route}${sep}from=right_now&step=${encodeURIComponent(stepId)}`;
}

/**
 * Starts (or replaces) the active sequence from the dashboard's "Open"
 * button. `steps` should be every not-yet-done step with a route, in
 * display order — a single step is never worth sequencing, since there's
 * nothing to return to afterward.
 */
export function startRightNowSequence(steps: RightNowStep[]) {
  if (steps.length < 1) {
    clearRightNowSequence();
    return;
  }
  writeSequence(steps, Date.now());
}

/**
 * Called from MomentReflection right before it would show "how are you
 * feeling now?". If `stepId` matches a step in an active sequence, marks
 * it done in the stored list and returns the marked-up route for
 * whichever step is next — the caller should navigate there instead of
 * showing the reflection. Returns null when there's no active sequence,
 * `stepId` isn't part of it, or it was the last step (the sequence is
 * cleared either way, so the reflection shows normally from here on).
 */
export function advanceRightNowSequence(stepId: string | null): string | null {
  if (!stepId) return null;
  const sequence = readSequence();
  if (!sequence) return null;
  const remaining = sequence.steps.filter((s) => s.id !== stepId);
  if (remaining.length === sequence.steps.length) return null; // stepId wasn't in this sequence
  if (remaining.length === 0) {
    // Last step of the run: go straight back to the dashboard.
    clearRightNowSequence();
    return '/dashboard';
  }
  writeSequence(remaining, sequence.startedAt);
  const next = remaining[0];
  return withRightNowMarker(next.route, next.id);
}
