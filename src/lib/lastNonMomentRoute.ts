const KEY = 'theralink_last_non_moment_route';
const ALLOWED = ['/toolkit', '/library', '/tools', '/dashboard', '/progress', '/history', '/get-help', '/find-support'];

/** Remember the last ordinary screen so closing a Moment returns there. */
export function recordRoute(pathname: string, search: string) {
  if (pathname.startsWith('/moments') || pathname.startsWith('/right-now')) return;
  if (!ALLOWED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
  try { sessionStorage.setItem(KEY, `${pathname}${search}`); } catch { /* storage unavailable */ }
}

export function lastNonMomentRoute(): string | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return v && v.startsWith('/') && !v.startsWith('//') ? v : null;
  } catch { return null; }
}
