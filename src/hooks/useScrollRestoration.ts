import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const RESTORE_FLAG = 'theralink:restore-scroll';

/** Mark the next navigation as a "return" so scroll position is restored. */
export function markScrollRestoreFor(pathname: string) {
  try { sessionStorage.setItem(RESTORE_FLAG, pathname); } catch { /* ignore */ }
}

/**
 * Preserve the app scroll position when the user comes *back* to a screen —
 * whether that is a browser back, an in-app back button, or a bottom-nav tap
 * that was flagged as a return. Content loads asynchronously, so we retry the
 * restore for a short window until the page is tall enough.
 */
export function useScrollRestoration(_el?: HTMLElement | null) {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    const key = `theralink:scroll:${location.pathname}`;

    let flagged = false;
    try {
      const flag = sessionStorage.getItem(RESTORE_FLAG);
      if (flag && flag === location.pathname) {
        flagged = true;
        sessionStorage.removeItem(RESTORE_FLAG);
      }
    } catch { /* ignore */ }

    let cancelled = false;

    // A saved offset means the user has been on this screen before in this
    // session, so coming back to it should land where they left off — whether
    // that was a browser back, an in-app back button or a nav tap.
    const raw = sessionStorage.getItem(key);
    const y = raw ? parseInt(raw, 10) : 0;
    const hasSaved = !Number.isNaN(y) && y > 0;

    if (navType === 'POP' || flagged || hasSaved) {
      if (hasSaved) {
        const start = Date.now();
        const attempt = () => {
          if (cancelled) return;
          window.scrollTo(0, y);
          const reached = Math.abs(window.scrollY - y) < 4;
          // Cards mount progressively; keep trying briefly until the page is
          // tall enough to hold the saved offset.
          if (!reached && Date.now() - start < 1500) {
            requestAnimationFrame(attempt);
          }
        };
        requestAnimationFrame(attempt);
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
      cancelled = true;
      save();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
    };
  }, [location.pathname, navType]);
}
