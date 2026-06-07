import { useEffect } from 'react';

interface PageMeta {
  title: string;
  description: string;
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

export function usePageMeta({ title, description }: PageMeta) {
  useEffect(() => {
    const fullTitle = `${title} | Theralink`;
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
    const url = `https://theralinkapp.me${window.location.pathname}`;
    canonical.setAttribute('href', url);
    const prevOgUrl = setMeta('meta[property="og:url"]', 'content', url);

    return () => {
      document.title = previousTitle;
      if (prevDesc !== null) setMeta('meta[name="description"]', 'content', prevDesc);
      if (prevOgTitle !== null) setMeta('meta[property="og:title"]', 'content', prevOgTitle);
      if (prevOgDesc !== null) setMeta('meta[property="og:description"]', 'content', prevOgDesc);
      if (prevTwTitle !== null) setMeta('meta[name="twitter:title"]', 'content', prevTwTitle);
      if (prevTwDesc !== null) setMeta('meta[name="twitter:description"]', 'content', prevTwDesc);
      if (prevOgUrl !== null) setMeta('meta[property="og:url"]', 'content', prevOgUrl);
      if (prevCanonical) canonical.setAttribute('href', prevCanonical);
    };
  }, [title, description]);
}
