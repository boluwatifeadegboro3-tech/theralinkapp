/**
 * Applies a newly published version without losing the person's place.
 *
 * - Never reloads while something has been typed and not saved, or while a
 *   text field is focused.
 * - Prefers the next in-app screen change (they are leaving the screen anyway),
 *   or the moment the tab is put in the background.
 * - Before reloading, remembers the exact address and scroll position, and
 *   restores both after the new version loads.
 */
const SNAPSHOT_KEY = "theralink:update-snapshot";

type Snapshot = { url: string; y: number; at: number };

function hasUnsavedTyping(): boolean {
  const active = document.activeElement as HTMLElement | null;
  if (active && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))) return true;
  const fields = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])",
  );
  for (const f of Array.from(fields)) {
    if (f.value !== f.defaultValue) return true;
  }
  return false;
}

function saveSnapshot(url: string) {
  try {
    const snap: Snapshot = { url, y: url === currentUrl() ? window.scrollY : 0, at: Date.now() };
    sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap));
  } catch { /* ignore */ }
}

const currentUrl = () => window.location.pathname + window.location.search + window.location.hash;

/** Call once on startup: returns the person to where they were before an update reload. */
export function restoreAfterUpdate() {
  let snap: Snapshot | null = null;
  try {
    const raw = sessionStorage.getItem(SNAPSHOT_KEY);
    sessionStorage.removeItem(SNAPSHOT_KEY);
    snap = raw ? JSON.parse(raw) : null;
  } catch { /* ignore */ }
  if (!snap || Date.now() - snap.at > 60_000 || snap.url !== currentUrl() || snap.y <= 0) return;
  const target = snap.y;
  const started = Date.now();
  const tryScroll = () => {
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    if (maxY >= target - 2) {
      window.scrollTo(0, target);
      return;
    }
    if (Date.now() - started < 5000) setTimeout(tryScroll, 100);
    else window.scrollTo(0, Math.max(0, maxY));
  };
  setTimeout(tryScroll, 50);
}

let pending = false;
let reloading = false;

function reloadTo(url: string) {
  if (reloading) return;
  reloading = true;
  saveSnapshot(url);
  if (url === currentUrl()) window.location.reload();
  else window.location.assign(url);
}

/** Call when a new version has taken over this tab. */
export function scheduleSafeUpdateReload() {
  if (pending) return;
  pending = true;

  // 1. Next in-app screen change: load the new screen fresh on the new version.
  const wrap = (method: "pushState" | "replaceState") => {
    const original = history[method].bind(history);
    history[method] = function (data: unknown, unused: string, url?: string | URL | null) {
      if (method === "pushState" && url != null && !reloading) {
        const next = new URL(String(url), window.location.href);
        if (next.origin === window.location.origin) {
          const nextPath = next.pathname + next.search + next.hash;
          if (next.pathname !== window.location.pathname) {
            reloadTo(nextPath);
            return;
          }
        }
      }
      return original(data, unused, url);
    } as History[typeof method];
  };
  wrap("pushState");

  // 2. Tab put in the background with nothing unsaved.
  const onHidden = () => {
    if (document.visibilityState === "hidden" && !hasUnsavedTyping()) reloadTo(currentUrl());
  };
  document.addEventListener("visibilitychange", onHidden);

  // 3. Tab left open and untouched for 2 minutes with nothing unsaved:
  //    update in place, same screen and scroll position.
  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  const armIdle = () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!hasUnsavedTyping()) reloadTo(currentUrl());
      else armIdle();
    }, 2 * 60 * 1000);
  };
  ["pointerdown", "keydown", "scroll", "touchstart"].forEach((e) =>
    window.addEventListener(e, armIdle, { passive: true }),
  );
  armIdle();
}
