import { useEffect } from 'react';
import { useSay } from '@/i18n/plain';
import { canonicalUrl, fullPageTitle } from '@/lib/shareMeta';

interface PageMeta {
  title: string;
  description: string;
  noIndex?: boolean;
}

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
  if (el) {
    const prev = el.getAttribute(attr) || '';
    el.setAttribute(attr, value);
    return prev;
  }
  return null;
}

function ensureLink(rel: string): HTMLLinkElement {
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  return el;
}

function ensureMeta(name: string): HTMLMetaElement {
  let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  return el;
}

export function usePageMeta({ title: englishTitle, description: englishDescription, noIndex }: PageMeta) {
  const say = useSay();
  const title = say(englishTitle);
  const description = say(englishDescription);
  useEffect(() => {
    const fullTitle = fullPageTitle(title);
    const previousTitle = document.title;
    document.title = fullTitle;

    const prevDesc = setMeta('meta[name="description"]', 'content', description);
    const prevOgTitle = setMeta('meta[property="og:title"]', 'content', fullTitle);
    const prevOgDesc = setMeta('meta[property="og:description"]', 'content', description);
    const prevTwTitle = setMeta('meta[name="twitter:title"]', 'content', fullTitle);
    const prevTwDesc = setMeta('meta[name="twitter:description"]', 'content', description);

    // Per-route self-referencing canonical
    const canonical = ensureLink('canonical');
    const prevCanonical = canonical.getAttribute('href');
    const url = canonicalUrl(window.location.pathname);
    canonical.setAttribute('href', url);
    const prevOgUrl = setMeta('meta[property="og:url"]', 'content', url);

    // Per-route robots noindex (used to keep certain pages out of search results
    // and to prevent them from being surfaced as Google sitelinks).
    let robotsEl: HTMLMetaElement | null = null;
    let prevRobots: string | null = null;
    let robotsCreated = false;
    if (noIndex) {
      const existing = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
      if (existing) {
        prevRobots = existing.getAttribute('content');
        existing.setAttribute('content', 'noindex,nofollow');
        robotsEl = existing;
      } else {
        robotsEl = ensureMeta('robots');
        robotsEl.setAttribute('content', 'noindex,nofollow');
        robotsCreated = true;
      }
    }

    return () => {
      document.title = previousTitle;
      if (prevDesc !== null) setMeta('meta[name="description"]', 'content', prevDesc);
      if (prevOgTitle !== null) setMeta('meta[property="og:title"]', 'content', prevOgTitle);
      if (prevOgDesc !== null) setMeta('meta[property="og:description"]', 'content', prevOgDesc);
      if (prevTwTitle !== null) setMeta('meta[name="twitter:title"]', 'content', prevTwTitle);
      if (prevTwDesc !== null) setMeta('meta[name="twitter:description"]', 'content', prevTwDesc);
      if (prevOgUrl !== null) setMeta('meta[property="og:url"]', 'content', prevOgUrl);
      if (prevCanonical) canonical.setAttribute('href', prevCanonical);
      if (robotsEl) {
        if (robotsCreated) robotsEl.remove();
        else if (prevRobots !== null) robotsEl.setAttribute('content', prevRobots);
      }
    };
  }, [title, description, noIndex]);
}
