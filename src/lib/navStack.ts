/**
 * In-tab navigation tracking so back buttons can tell the difference between
 * "user navigated here from within the app" and "user deep-linked / opened
 * a new tab".
 *
 * The position lives on the browser history entry itself, so it survives a
 * reload in the same tab and never leaks across tabs.
 */

/**
 * How far into this tab's in-app history the current screen sits. Read from
 * the router's own position marker on the browser history entry, so it can
 * never drift from the real history (a separately stored counter did: after
 * a reopened tab or a redirect it said "there is a screen behind this one"
 * when there was none, and Back did nothing).
 */
export function getDepth(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const idx = (window.history.state as { idx?: unknown } | null)?.idx;
    return typeof idx === 'number' && Number.isFinite(idx) && idx > 0 ? idx : 0;
  } catch { return 0; }
}
export function canGoBackInApp(): boolean { return getDepth() > 0; }

/* ------------------------------------------------------------------ *
 * Screens that no longer exist (deleted entry, removed focus area,
 * finished flow). Back skips over these and lands on the nearest
 * screen that is still there.
 * ------------------------------------------------------------------ */

const GONE_KEY = 'tl_nav_gone';

function readGone(): string[] {
  try {
    const v = sessionStorage.getItem(GONE_KEY);
    return v ? (JSON.parse(v) as string[]) : [];
  } catch { return []; }
}

/** Mark a route (pathname) as no longer reachable, so back skips it. */
export function markRouteGone(path: string) {
  if (!path) return;
  try {
    const list = readGone().filter((p) => p !== path);
    list.push(path);
    sessionStorage.setItem(GONE_KEY, JSON.stringify(list.slice(-30)));
  } catch {}
}

/** True when the given pathname points at something that has been removed. */
export function isRouteGone(path: string): boolean {
  if (!path) return false;
  return readGone().includes(path);
}
