// A cross-page signal that today's "Today's Focus" plan should be force-
// regenerated on next load, rather than served from cache — set whenever
// something that feeds the plan (focus areas, now also a wellbeing goal)
// changes outside the page that will next read the plan.
const FOCUS_DIRTY_KEY = 'theralink:focus-plan-dirty';

export function markFocusPlanDirty() {
  try {
    localStorage.setItem(FOCUS_DIRTY_KEY, new Date().toISOString().slice(0, 10));
  } catch {
    // non-blocking
  }
}

export function isFocusPlanDirty(today: string): boolean {
  try {
    return localStorage.getItem(FOCUS_DIRTY_KEY) === today;
  } catch {
    return false;
  }
}

export function clearFocusPlanDirty() {
  try {
    localStorage.removeItem(FOCUS_DIRTY_KEY);
  } catch {
    // non-blocking
  }
}
