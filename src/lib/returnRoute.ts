import { isValidAppRoute } from '@/lib/appRoutes';

/** A `returnTo` value that is a real in-app path (never another site), or null. */
export function safeReturnRoute(value: string | null): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null;
  try {
    const url = new URL(value, 'https://theralinkapp.me');
    if (url.origin !== 'https://theralinkapp.me' || !isValidAppRoute(url.pathname)) return null;
    return `${url.pathname}${url.search}`;
  } catch { return null; }
}

/** The validated `returnTo` of the current page, if any. */
export function currentReturnRoute(): string | null {
  if (typeof window === 'undefined') return null;
  return safeReturnRoute(new URLSearchParams(window.location.search).get('returnTo'));
}
