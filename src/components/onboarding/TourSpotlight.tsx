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
      setRect(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = requestAnimationFrame(() => setRect(measure(selector)));
    };
    update();

    // Bring the target fully into view once, then keep tracking its rect
    // through the resulting scroll so the highlight arrives already aligned.
    const target = document.querySelector<HTMLElement>(`[data-tour="${selector}"]`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    // A couple of late re-measures cover layout that settles after mount
    // (images, async cards, the scroll-into-view animation itself).
    const t1 = setTimeout(update, 260);
    const t2 = setTimeout(update, 650);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [selector, active]);

  return rect;
}
