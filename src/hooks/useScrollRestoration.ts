import { isTakingOverBakedGuide } from '@/lib/bakedGuide';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const RESTORE_FLAG = 'theralink:restore-scroll';

/** In-memory mirror of the saved offsets, in case session storage is blocked. */
const memoryOffsets = new Map<string, number>();
/** Last few visited pathnames, used to detect "went straight back". */
const recentPaths: string[] = [];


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
export function useScrollRestoration() {
  const location = useLocation();
  const navType = useNavigationType();
  const isFirstRunRef = useRef(true);
  // The Library's topics and lists share one path, so each keeps its own place.
  const place = location.pathname === '/library' ? location.pathname + location.search : location.pathname;

  useEffect(() => {
    // React Router reports 'POP' for the very first location on any fresh
    // page load (a real page load, not an in-app back), which would
    // otherwise make this treat a refresh as a "return" and try to restore
    // a possibly-stale saved offset instead of starting at the top.
    const isFirstRun = isFirstRunRef.current;
    isFirstRunRef.current = false;
    // We manage offsets ourselves; the browser's own restoration fights with
    // async-mounting content and lands the user at the top.
    try {
      if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    } catch { /* ignore */ }

    const key = `theralink:scroll:${place}`;

    let flagged = false;
    try {
      const flag = sessionStorage.getItem(RESTORE_FLAG);
      if (flag && flag === location.pathname) {
        flagged = true;
        sessionStorage.removeItem(RESTORE_FLAG);
      }
    } catch { /* ignore */ }
    // Going straight back to the screen you just came from (A → B → A via a
    // cancel/close/back button that pushes or replaces) is a return too, so
    // the person lands where they were instead of at the top.
    const prevPath = recentPaths[recentPaths.length - 2];
    if (!isFirstRun && navType !== 'POP' && prevPath === place) flagged = true;
    if (recentPaths[recentPaths.length - 1] !== place) {
      recentPaths.push(place);
      if (recentPaths.length > 5) recentPaths.shift();
    }


    let cancelled = false;
    // While a restore is in flight the page is still short and the browser
    // emits scroll events at ~0. Saving those would wipe the offset we are
    // trying to return to, which is what made the dashboard snap to the top.
    let restoring = false;

    // Only a *return* restores the old offset: a browser back, an in-app back
    // button, or a nav tap explicitly flagged as a return. Opening a screen
    // fresh must always start at the top, even if it was visited earlier in
    // this session.
    let raw: string | null = null;
    try { raw = sessionStorage.getItem(key); } catch { /* ignore */ }
    const stored = raw ? parseInt(raw, 10) : NaN;
    const y = Number.isNaN(stored) ? memoryOffsets.get(key) ?? 0 : stored;
    const hasSaved = y > 0;

    // If the user tries to scroll/tap/drag themselves, stop forcing the
    // restore immediately — fighting their input for up to 6s is exactly
    // what made the page feel frozen until they happened to scroll to the
    // spot the loop was forcing them toward.
    const stopRestoring = () => { restoring = false; };

    if ((navType === 'POP' && !isFirstRun) || flagged) {
      if (hasSaved) {
        restoring = true;
        window.addEventListener('touchstart', stopRestoring, { passive: true, once: true });
        window.addEventListener('pointerdown', stopRestoring, { once: true });
        window.addEventListener('wheel', stopRestoring, { passive: true, once: true });
        const start = Date.now();
        const attempt = () => {
          if (cancelled || !restoring) return;
          window.scrollTo(0, y);
          const reached = Math.abs(window.scrollY - y) < 4;
          // Cards mount progressively; keep trying briefly until the page is
          // tall enough to hold the saved offset.
          // Dashboard cards mount over several seconds (queries, images), so
          // keep re-applying the offset for longer than a single frame burst.
          if (!reached && Date.now() - start < 6000) {
            requestAnimationFrame(attempt);
          } else {
            restoring = false;
          }
        };
        requestAnimationFrame(attempt);
      }
    } else {
      // Someone already reading a guide keeps their place while the app loads.
      if (!isTakingOverBakedGuide()) window.scrollTo(0, 0);
    }

    const save = () => {
      if (restoring) return;
      const value = window.scrollY;
      memoryOffsets.set(key, value);
      try {
        sessionStorage.setItem(key, String(value));
      } catch { /* ignore */ }
    };

    const onScroll = () => save();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    return () => {
      cancelled = true;
      // No save() here: by the time this cleanup runs the next screen has
      // already rendered, the page is shorter and scrollY has been clamped
      // (often to 0). Saving then overwrote the real offset, so cancelling a
      // feature dropped people at the top of the dashboard. The scroll
      // listener above already holds the last real position.
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
      window.removeEventListener('touchstart', stopRestoring);
      window.removeEventListener('pointerdown', stopRestoring);
      window.removeEventListener('wheel', stopRestoring);
    };
  }, [place, location.pathname, navType]);
}

