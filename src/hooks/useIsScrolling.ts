import { useEffect } from 'react';
import { useAppScroll } from './useAppScroll';

/**
 * Toggles `data-scrolling="true"` on <html> while the user is actively
 * scrolling the app's main scroll container. CSS uses this to pause
 * non-essential animations (orb pulse, breath circle, candle flicker)
 * so they don't compete with the GPU during a scroll. Cleared 150ms
 * after the last scroll event.
 *
 * Mount once near the app root.
 */
export function useIsScrolling() {
  let timer: number | null = null;

  useAppScroll(() => {
    document.documentElement.dataset.scrolling = 'true';
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      document.documentElement.dataset.scrolling = 'false';
      timer = null;
    }, 150);
  });

  useEffect(() => {
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      document.documentElement.dataset.scrolling = 'false';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
