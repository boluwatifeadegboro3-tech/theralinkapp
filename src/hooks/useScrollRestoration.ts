import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Preserve the app scroll position across back-navigation.
 *
 * Wires the element registered by `AppScrollContainer` to sessionStorage
 * keyed on `pathname`. On PUSH navigations we reset to top (expected new
 * screen). On POP (browser/hardware back), we restore the saved offset
 * once children have painted.
 */
export function useScrollRestoration(el: HTMLElement | null) {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    if (!el) return;
    const key = `theralink:scroll:${location.pathname}`;

    if (navType === 'POP') {
      const raw = sessionStorage.getItem(key);
      const y = raw ? parseInt(raw, 10) : 0;
      if (!Number.isNaN(y) && y > 0) {
        // Wait for layout + fade-in transform to settle, then restore.
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.scrollTop = y;
          });
        });
      }
    } else {
      el.scrollTop = 0;
    }

    const save = () => {
      try {
        sessionStorage.setItem(key, String(el.scrollTop));
      } catch { /* ignore */ }
    };

    const onScroll = () => {
      // Throttle-lite: save on every scroll frame; cheap for a single element.
      save();
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      save();
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
    };
  }, [el, location.pathname, navType]);
}
