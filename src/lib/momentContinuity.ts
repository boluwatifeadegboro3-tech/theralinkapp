import { isValidAppRoute } from '@/lib/appRoutes';

const PREFIX = 'theralink_moment:';
const TTL = 2 * 60 * 60 * 1000;

export function momentStorageKey(userId: string, pathname: string, field: string) {
  return `${PREFIX}${userId}:${pathname}:${field}`;
}

export function readMomentState<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return fallback;
    const saved = JSON.parse(raw);
    if (typeof saved.at !== 'number' || Date.now() - saved.at > TTL) {
      sessionStorage.removeItem(key);
      return fallback;
    }
    return saved.value as T;
  } catch { return fallback; }
}

export function writeMomentState(key: string, value: unknown) {
  try { sessionStorage.setItem(key, JSON.stringify({ value, at: Date.now() })); } catch { /* storage unavailable */ }
}

export function clearMomentState(userId?: string, pathname?: string) {
  try {
    const prefix = userId ? `${PREFIX}${userId}:${pathname ?? ''}` : PREFIX;
    Object.keys(sessionStorage).filter((key) => key.startsWith(prefix)).forEach((key) => sessionStorage.removeItem(key));
  } catch { /* storage unavailable */ }
}

/** Never accept an external or unrelated destination supplied in a query. */
export function momentReturnRoute(value: string | null): string | null {
  if (!value || !value.startsWith('/moments/') || !isValidAppRoute(value)) return null;
  try {
    const url = new URL(value, 'https://theralinkapp.me');
    if (url.origin !== 'https://theralinkapp.me') return null;
    return `${url.pathname}${url.search}`;
  } catch { return null; }
}

export function withMomentReturn(destination: string, returnRoute: string): string {
  if (!momentReturnRoute(returnRoute)) return destination;
  const url = new URL(destination, 'https://theralinkapp.me');
  url.searchParams.set('returnTo', returnRoute);
  return `${url.pathname}${url.search}${url.hash}`;
}
/** Thera link for someone who steps out of a Moment partway to talk. The
 * Moment's title, the step they were on and what they had picked or written
 * travel with them, so Thera starts from there and can offer the way back. */
export function theraFromMoment(momentId: string, title: string, step: string, soFar: string): string {
  const params = new URLSearchParams({ from: `moment_${momentId}`, paused: title.slice(0, 80), pausedStep: step.slice(0, 120) });
  const ref = soFar.trim().slice(0, 300);
  if (ref) params.set('ref', ref);
  return `/thera?${params.toString()}`;
}
