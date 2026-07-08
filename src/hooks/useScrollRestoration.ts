import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Preserve the app scroll position across back-navigation using window
 * scroll (the document is the scroll surface). The `el` argument is kept
 * for API compatibility with earlier callers but is unused.
 */
export function useScrollRestoration(_el?: HTMLElement | null) {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    const key = `theralink:scroll:${location.pathname}`;

    if (navType === 'POP') {
      const raw = sessionStorage.getItem(key);
      const y = raw ? parseInt(raw, 10) : 0;
      if (!Number.isNaN(y) && y > 0) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            window.scrollTo(0, y);
          });
        });
      }
    } else {
      window.scrollTo(0, 0);
    }

    const save = () => {
      try {
        sessionStorage.setItem(key, String(window.scrollY));
      } catch { /* ignore */ }
    };

    const onScroll = () => save();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      save();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
    };
  }, [location.pathname, navType]);
}
