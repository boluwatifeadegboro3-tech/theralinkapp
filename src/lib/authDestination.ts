/** Only local app destinations may survive sign-in; never accept an external redirect. */
export function safeAuthDestination(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\s\u0000-\u001f]/.test(value)) return null;
  try {
    const url = new URL(value, 'https://theralinkapp.me');
    if (url.origin !== 'https://theralinkapp.me' || ['/auth', '/reset-password'].includes(url.pathname)) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function signInDestination(location: { pathname: string; search: string; hash: string }): string {
  return `/auth?redirect=${encodeURIComponent(location.pathname + location.search + location.hash)}`;
}