import { useEffect, type RefObject } from 'react';

/**
 * Fades `.tl-reveal` children of `root` up into place as they scroll into
 * view, once each. Turns the hidden starting state on (html.motion-ok) only
 * here, so content is always visible without JavaScript, and shows
 * everything at once where IntersectionObserver is missing.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('.tl-reveal'));
    if (typeof IntersectionObserver === 'undefined') {
      items.forEach((i) => i.classList.add('is-in'));
      return;
    }
    document.documentElement.classList.add('motion-ok');
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [root]);
}
