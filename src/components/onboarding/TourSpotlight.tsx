import { useEffect, useState } from 'react';

export interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** First on-screen (visible, non-zero-size) match for a `data-tour` selector. */
function measure(selector: string): SpotlightRect | null {
  const candidates = document.querySelectorAll<HTMLElement>(`[data-tour="${selector}"]`);
  for (const el of Array.from(candidates)) {
    if (el.offsetParent === null) continue; // display:none or detached
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
    }
  }
  return null;
}

/**
 * Tracks the live viewport rect of the real element a tour step points at
 * (via `data-tour="<selector>"`), so the highlight can follow it through
 * scrolling, resizing and its own mount-in animations. Returns null when
 * there's no selector, or the element isn't actually on screen right now —
 * callers fall back to a plain centered card in that case.
 */
export function useSpotlightTarget(selector: string | undefined, active: boolean): SpotlightRect | null {
  const [rect, setRect] = useState<SpotlightRect | null>(null);

  useEffect(() => {
    if (!active || !selector) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- this effect tracks live DOM layout (an external system) via rAF/scroll/resize; this is its early-exit guard, not render-derivable
      setRect(null);
      return;
    }
    let frame = 0;
    let found = false;
    let scrolled = false;
    const update = () => {
      frame = requestAnimationFrame(() => {
        const next = measure(selector);
        if (next) {
          found = true;
          // Bring the target fully into view the first time it's found (it
          // may not exist yet on the first tick, right after navigating to
          // a still-loading route), then just keep tracking its rect.
          if (!scrolled) {
            scrolled = true;
            Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${selector}"]`))
              .find((el) => el.offsetParent !== null)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
        setRect(next);
      });
    };
    update();

    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    // Keeps checking for a while rather than giving up after a couple of
    // fixed delays — the tour may have just navigated to a lazy-loaded
    // route, whose chunk fetch + first render can take longer than a
    // same-page layout settle would.
    const poll = window.setInterval(() => { if (!found) update(); }, 200);
    const stopPoll = window.setTimeout(() => window.clearInterval(poll), 10000);

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(poll);
      window.clearTimeout(stopPoll);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [selector, active]);

  return rect;
}
