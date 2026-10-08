/**
 * Remembers an exercise the person left part-way through, so leaving a
 * screen never forces them to start again. Stored on this device only,
 * expires after an hour, cleared on finish and on sign-out.
 */
const KEY = 'theralink_active_activity';
const TTL_MS = 60 * 60 * 1000;

export type ActiveActivity = {
  id: string;
  title: string;
  route: string;
  step: number;
  total: number;
  updatedAt: number;
};

export function saveActiveActivity(a: Omit<ActiveActivity, 'updatedAt'>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...a, updatedAt: Date.now() }));
    window.dispatchEvent(new Event('theralink:activity-changed'));
  } catch { /* ignore */ }
}

export function getActiveActivity(): ActiveActivity | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const a = JSON.parse(raw) as ActiveActivity;
    if (!a?.route || Date.now() - a.updatedAt > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return a;
  } catch {
    return null;
  }
}

/** Step to resume at for a given activity id, or 0. */
export function resumeStepFor(id: string): number {
  const a = getActiveActivity();
  return a && a.id === id ? a.step : 0;
}

export function clearActiveActivity(id?: string) {
  try {
    const a = getActiveActivity();
    if (id && a && a.id !== id) return;
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event('theralink:activity-changed'));
  } catch { /* ignore */ }
}
