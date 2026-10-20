const RECOVERY_KEY = 'theralink:chunk-recovery-at';

/** Fetch fresh HTML once, without losing the route, query, or fragment. */
export function recoverStalePage(): boolean {
  if (navigator.onLine === false) return false;
  try {
    // A session guard prevents a broken release from repeatedly reloading.
    if (sessionStorage.getItem(RECOVERY_KEY)) return false;
    const url = new URL(window.location.href);
    url.searchParams.set('__tl_reload', String(Date.now()));
    sessionStorage.setItem(RECOVERY_KEY, String(Date.now()));
    // A new document URL bypasses cached HTML referencing removed page files.
    window.location.replace(url.href);
    return true;
  } catch {
    // If storage or navigation is unavailable, show the normal recovery UI.
    return false;
  }
}