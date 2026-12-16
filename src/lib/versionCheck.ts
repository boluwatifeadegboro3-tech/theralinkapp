/**
 * Picks up a newly published release in an open tab, without anyone having
 * to clear their browser history. The running build's id is compared with
 * /version.json (never cached); when they differ the new version is applied
 * at a safe moment by scheduleSafeUpdateReload (never mid-typing, and back
 * on the same screen). Works with or without the service worker.
 */
const CHECK_EVERY_MS = 5 * 60 * 1000;
const APPLIED_KEY = 'theralink:applied-build';

/** One reload per published build per session, so a slow-to-update server copy can never cause a reload loop. */
function alreadyApplied(id: string): boolean {
  try { return sessionStorage.getItem(APPLIED_KEY) === id; } catch { return false; }
}
function markApplied(id: string) {
  try { sessionStorage.setItem(APPLIED_KEY, id); } catch { /* storage unavailable */ }
}

export async function fetchLatestBuildId(fetcher: typeof fetch = fetch): Promise<string | null> {
  try {
    const res = await fetcher(`/version.json?ts=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: unknown };
    return typeof data.id === 'string' && data.id ? data.id : null;
  } catch {
    return null;
  }
}

export function isNewerBuild(running: string, latest: string | null): boolean {
  return !!latest && latest !== running;
}

export function startVersionCheck(running: string, onNewVersion: () => void) {
  let found = false;
  const check = async () => {
    if (found || document.visibilityState !== 'visible') return;
    if (typeof navigator.onLine === 'boolean' && !navigator.onLine) return;
    const latest = await fetchLatestBuildId();
    if (isNewerBuild(running, latest) && latest && !alreadyApplied(latest)) {
      found = true;
      markApplied(latest);
      onNewVersion();
    }
  };
  window.setInterval(check, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', check);
  window.addEventListener('focus', check);
  window.addEventListener('pageshow', check);
  window.addEventListener('online', check);
  void check();
}
