/**
 * Window events that let a "necessary setup" screen tell the app tour it can
 * resume. A tour step marks itself with one of these via `pausesTourFor`;
 * the screen it sends the person to dispatches the same event once they've
 * actually saved, so the tour picks back up automatically instead of just
 * vanishing the moment they navigate away.
 */
export const THERAPIST_SETUP_SAVED_EVENT = 'theralink:therapist-setup-saved';

export function announceTherapistSetupSaved() {
  window.dispatchEvent(new CustomEvent(THERAPIST_SETUP_SAVED_EVENT));
}

/**
 * Lets a home screen (Dashboard, Therapist console) tell the app tour it has
 * actually finished its own splash-to-content load, so the tour can wait for
 * real content instead of showing itself over whatever's on screen after a
 * flat timer. `lastPaintedPath` also lets a late-attaching listener (e.g. a
 * "retake tour" replay on an already-painted page, where this event already
 * fired once and won't fire again without a remount) ask "has this already
 * happened?" instead of only being able to listen for it going forward.
 */
export const DASHBOARD_PAINTED_EVENT = 'theralink:dashboard-painted';

let lastPaintedPath: string | null = null;

export function markDashboardPainted(path: string) {
  lastPaintedPath = path;
  window.dispatchEvent(new CustomEvent(DASHBOARD_PAINTED_EVENT, { detail: { path } }));
}

export function isDashboardPainted(path: string): boolean {
  return lastPaintedPath === path;
}

/** Test-only: clears remembered paint state so it doesn't leak between tests. */
export function __resetDashboardPaintedForTests() {
  lastPaintedPath = null;
}
