import { useEffect, useRef } from 'react';
import { useAppScroll } from './useAppScroll';

/**
 * Toggles `data-scrolling="true"` on <html> while the user is actively
 * scrolling the app's main scroll container. CSS uses this to pause
 * non-essential animations (orb pulse, breath circle, candle flicker)
 * so they don't compete with the GPU during a scroll. Cleared 180ms
 * after the last scroll event.
 *
 * Mount once near the app root.
 */
export function useIsScrolling() {
  const timerRef = useRef<number | null>(null);
  const isScrollingRef = useRef(false);

  useAppScroll(() => {
    if (!isScrollingRef.current) {
      isScrollingRef.current = true;
      document.documentElement.dataset.scrolling = 'true';
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      isScrollingRef.current = false;
      document.documentElement.dataset.scrolling = 'false';
      timerRef.current = null;
    }, 180);
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      document.documentElement.dataset.scrolling = 'false';
    };
  }, []);
}
