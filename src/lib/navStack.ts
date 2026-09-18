/**
 * In-tab navigation tracking so back buttons can tell the difference between
 * "user navigated here from within the app" and "user deep-linked / opened
 * a new tab". Also stores per-history-key scroll positions so returning to a
 * page restores the user's previous position instead of resetting to the top.
 *
 * Persisted to sessionStorage so it survives a full page reload in the same
 * tab but never leaks across tabs/sessions.
 */

const DEPTH_KEY = 'tl_nav_depth';
const SCROLL_KEY = 'tl_nav_scroll';
const MAX_SCROLL_ENTRIES = 50;

type ScrollMap = Record<string, { win: number; main: number }>;

function readDepth(): number {
  try {
    const v = sessionStorage.getItem(DEPTH_KEY);
    return v ? parseInt(v, 10) || 0 : 0;
  } catch { return 0; }
}

function writeDepth(n: number) {
  try { sessionStorage.setItem(DEPTH_KEY, String(Math.max(0, n))); } catch {}
}

export function bumpDepth() { writeDepth(readDepth() + 1); }
export function popDepth() { writeDepth(readDepth() - 1); }
export function getDepth(): number { return readDepth(); }
export function canGoBackInApp(): boolean { return readDepth() > 0; }

function readScroll(): ScrollMap {
  try {
    const v = sessionStorage.getItem(SCROLL_KEY);
    return v ? (JSON.parse(v) as ScrollMap) : {};
  } catch { return {}; }
}

function writeScroll(map: ScrollMap) {
  try {
    const keys = Object.keys(map);
    if (keys.length > MAX_SCROLL_ENTRIES) {
      // drop oldest (insertion-order keys)
      const trimmed: ScrollMap = {};
      keys.slice(-MAX_SCROLL_ENTRIES).forEach((k) => { trimmed[k] = map[k]; });
      map = trimmed;
    }
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(map));
  } catch {}
}

export function saveScroll(key: string, win: number, main: number) {
  if (!key) return;
  const map = readScroll();
  map[key] = { win, main };
  writeScroll(map);
}

export function readScrollFor(key: string): { win: number; main: number } | null {
  if (!key) return null;
  const map = readScroll();
  return map[key] ?? null;
}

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
