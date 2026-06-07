import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { bumpDepth, popDepth, saveScroll, readScrollFor } from '@/lib/navStack';
import { getAppScrollEl } from '@/hooks/useAppScroll';

/**
 * Mounted once inside RootLayout. Tracks the in-app nav stack depth
 * (so SmartBackButton knows whether navigate(-1) is safe) and persists
 * scroll positions per history entry for native-app-style restoration.
 */
export function NavigationTracker() {
  const location = useLocation();
  const navType = useNavigationType(); // 'POP' | 'PUSH' | 'REPLACE'
  const prevKeyRef = useRef<string | null>(null);

  // Track stack depth on each navigation.
  useEffect(() => {
    if (navType === 'PUSH') bumpDepth();
    else if (navType === 'POP') popDepth();
    // REPLACE: depth unchanged
  }, [location.key, navType]);

  // Save scroll position of the page we are *leaving*, restore for the
  // page we are *entering*.
  useEffect(() => {
    const prevKey = prevKeyRef.current;
    if (prevKey && prevKey !== location.key) {
      const el = getAppScrollEl();
      saveScroll(prevKey, window.scrollY || 0, el?.scrollTop || 0);
    }
    prevKeyRef.current = location.key;

    // Restore (or scroll to top) after the new route's content mounts.
    const restore = () => {
      const saved = readScrollFor(location.key);
      const el = getAppScrollEl();
      if (saved && navType === 'POP') {
        if (el) el.scrollTop = saved.main;
        window.scrollTo(0, saved.win);
      } else if (navType === 'PUSH') {
        if (el) el.scrollTop = 0;
        window.scrollTo(0, 0);
      }
    };
    // Two RAFs to wait for Suspense + lazy children to commit.
    const r1 = requestAnimationFrame(() => {
      const r2 = requestAnimationFrame(restore);
      (restore as any)._r2 = r2;
    });
    return () => {
      cancelAnimationFrame(r1);
      if ((restore as any)._r2) cancelAnimationFrame((restore as any)._r2);
    };
  }, [location.key, navType]);

  // Save on unload too, so a reload preserves position for the current key.
  useEffect(() => {
    const save = () => {
      const el = getAppScrollEl();
      saveScroll(location.key, window.scrollY || 0, el?.scrollTop || 0);
    };
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [location.key]);

  return null;
}
