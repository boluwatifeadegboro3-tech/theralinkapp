const RECOVERY_KEY = 'theralink:chunk-recovery-at';

/** Fetch fresh HTML once per failed asset, without losing the destination. */
export function recoverStalePage(failedMessage?: string): boolean {
  if (navigator.onLine === false) return false;
  try {
    // A previous deployment's recovery must not disable recovery for every
    // later deployment in this tab. Each removed asset gets one attempt;
    // failures without an asset URL retain the original session-wide guard.
    const asset = failedMessage?.match(/https?:\/\/[^\s"'<>]+\/assets\/[^\s"'<>]+\.js(?:\?[^\s"'<>]*)?/i)?.[0];
    const key = asset ? `${RECOVERY_KEY}:${new URL(asset).pathname}` : RECOVERY_KEY;
    if (sessionStorage.getItem(key)) return false;
    const url = new URL(window.location.href);
    url.searchParams.set('__tl_reload', String(Date.now()));
    sessionStorage.setItem(key, String(Date.now()));
    // A new document URL bypasses cached HTML referencing removed page files.
    window.location.replace(url.href);
    return true;
  } catch {
    // If storage or navigation is unavailable, show the normal recovery UI.
    return false;
  }
}