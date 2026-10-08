import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { bumpDepth, popDepth } from '@/lib/navStack';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';

/**
 * Mounted once inside RootLayout, so it runs for every route — not just the
 * ones that happen to render AppScrollContainer. Owns scroll restoration
 * globally (reset to top on a fresh PUSH navigation, restore the saved
 * offset on a POP/back) so every screen behaves the same way; previously
 * only the Dashboard route managed scroll at all, which left every other
 * page inheriting whatever scrollY the last page was at — the "lands at
 * the bottom" bug.
 */
export function NavigationTracker() {
  const location = useLocation();
  const navType = useNavigationType(); // 'POP' | 'PUSH' | 'REPLACE'

  useScrollRestoration();

  const isFirstRunRef = useRef(true);

  // Track stack depth on each navigation.
  useEffect(() => {
    // React Router reports 'POP' for the very first location on any fresh
    // page load (a real page load, not an in-app back). Treating that as a
    // real "went back" event silently decrements the depth counter on every
    // refresh even though the browser's actual history stack never moved —
    // eventually driving it to 0, at which point SmartBackButton wrongly
    // concludes there's no history and falls back to a hardcoded route
    // instead of a real back navigation. Skip the very first run.
    if (isFirstRunRef.current) {
      isFirstRunRef.current = false;
      return;
    }
    if (navType === 'PUSH') bumpDepth();
    else if (navType === 'POP') popDepth();
    // REPLACE: depth unchanged
  }, [location.key, navType]);

  return null;
}
