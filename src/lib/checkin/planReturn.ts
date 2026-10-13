/**
 * Keeps a person tethered to the recommended steps from their check in.
 *
 * When they open a recommended step we remember where to come back to, so
 * back / cancel / finishing that step returns them to the step list rather
 * than dropping them on the dashboard. Completed steps are remembered per
 * check in so the list shows what is already done.
 */

const RETURN_KEY = 'theralink:checkin_return';
const DONE_KEY_PREFIX = 'theralink:checkin_done:';
const TTL_MS = 6 * 60 * 60 * 1000; // 6h

export interface CheckInReturn {
  checkInId: string;
  stepId: string;
  route: string;
  /** Pathname of the screen the step actually sent them to, for scoping — see consumeCheckInReturn. */
  stepPath: string;
  expiresAt: number;
}

export function setCheckInReturn(checkInId: string, stepId: string, stepRoute: string) {
  try {
    const payload: CheckInReturn = {
      checkInId,
      stepId,
      route: `/check-in?resume=${encodeURIComponent(checkInId)}`,
      stepPath: stepRoute.split('?')[0] || stepRoute,
      expiresAt: Date.now() + TTL_MS,
    };
    sessionStorage.setItem(RETURN_KEY, JSON.stringify(payload));
  } catch {}
}

export function getCheckInReturn(): CheckInReturn | null {
  try {
    const raw = sessionStorage.getItem(RETURN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckInReturn;
    if (!parsed?.checkInId || !parsed?.route) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(RETURN_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearCheckInReturn() {
  try {
    sessionStorage.removeItem(RETURN_KEY);
  } catch {}
}

/** Clears every transient marker for a plan after the person finishes it. */
export function finishCheckInPlan(checkInId?: string | null) {
  clearCheckInReturn();
  if (checkInId) clearCompletedCheckInSteps(checkInId);
  try {
    sessionStorage.removeItem('theralink:active_checkin_plan');
    window.dispatchEvent(new CustomEvent('theralink:active-checkin-plan-change'));
  } catch {}
}

export function markCheckInStepDone(checkInId: string, stepId: string) {
  try {
    const current = getCompletedCheckInSteps(checkInId);
    if (current.includes(stepId)) return;
    sessionStorage.setItem(DONE_KEY_PREFIX + checkInId, JSON.stringify([...current, stepId]));
  } catch {}
}

export function getCompletedCheckInSteps(checkInId: string): string[] {
  try {
    const raw = sessionStorage.getItem(DONE_KEY_PREFIX + checkInId);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function clearCompletedCheckInSteps(checkInId: string) {
  try {
    sessionStorage.removeItem(DONE_KEY_PREFIX + checkInId);
  } catch {}
}

/**
 * Called on leaving a recommended step. Records it as done and hands back
 * the route to the step list, or null when no check in step is in play.
 *
 * Scoped to the screen the step actually sent them to (stepPath): without
 * this, a single global record meant "back/close/cancel from literally
 * anywhere" would consume it, so a step opened, abandoned without
 * finishing, and left stale in sessionStorage (up to the 6h TTL) could get
 * silently picked up by closing an unrelated screen later in the same
 * session — redirecting that unrelated close into this check-in's resume
 * view instead of wherever it actually belonged.
 */
export function consumeCheckInReturn(currentPath: string): string | null {
  const pending = getCheckInReturn();
  if (!pending) return null;
  if (currentPath.startsWith('/check-in')) return null;
  if (pending.stepPath && currentPath.split('?')[0] !== pending.stepPath) return null;
  markCheckInStepDone(pending.checkInId, pending.stepId);
  clearCheckInReturn();
  return pending.route;
}
