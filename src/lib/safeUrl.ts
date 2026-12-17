/**
 * Links typed by people (therapist websites, meeting links, homework links)
 * are only used when they are plain web addresses. Anything else, such as
 * `javascript:` or `data:`, becomes null so it can never run in Theralink.
 */
export function safeHttpUrl(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : /^www\./i.test(value) ? `https://${value}` : null;
  if (!withScheme) return null;
  try {
    const url = new URL(withScheme);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Opens a typed link in a new tab without giving that tab access to Theralink. */
export function openExternal(raw: string | null | undefined, target = '_blank', features = ''): boolean {
  const url = safeHttpUrl(raw);
  if (!url) return false;
  const win = window.open(url, target, ['noopener', 'noreferrer', features].filter(Boolean).join(','));
  if (win) win.opener = null;
  return true;
}
