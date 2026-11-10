import { useEffect, useRef, type ReactNode } from 'react';
import { loadGsap, prefersReducedMotion } from './gsapClient';

type Direction = 'up' | 'down' | 'left' | 'right';

interface GsapRevealProps {
  children: ReactNode;
  className?: string;
  /**
   * CSS selector (scoped to this wrapper) for items that should reveal
   * individually, staggered, instead of the section just moving as one
   * block — e.g. `.grid > *` for a features grid or logo row. The block
   * itself still fades/rises as the "lead" motion; the matched items stagger
   * in right after, so the whole thing still reads as one reveal moment
   * rather than a grid of things popping in together.
   */
  staggerSelector?: string;
  direction?: Direction;
  /** Travel distance in px for the block-level motion. */
  distance?: number;
  /** ScrollTrigger start position, e.g. 'top 82%'. */
  start?: string;
}

// Mirrors easeCalm in src/lib/motion.ts — GSAP takes a bezier string, not the
// array framer-motion uses, so it's duplicated here rather than imported.
const EASE_CALM = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

function offsetFor(direction: Direction, distance: number) {
  switch (direction) {
    case 'up':
      return { x: 0, y: distance };
    case 'down':
      return { x: 0, y: -distance };
    case 'left':
      return { x: distance, y: 0 };
    case 'right':
      return { x: -distance, y: 0 };
  }
}

/**
 * GSAP ScrollTrigger-driven reveal for landing sections: a single
 * direction-aware fade+rise for the section as a whole, with an optional
 * staggered child reveal layered on top for grid/list-style sections. Plays
 * once, the moment the section is ~18% into the viewport.
 *
 * This is the heavier, more choreographed sibling of `ScrollFade` (which
 * stays in use for the hero and the mobile preview-card screen, where a
 * simple scroll-linked fade is all that's needed). Sections with multiple
 * repeated items use this one instead so they get the staggered-children
 * treatment `ScrollFade` doesn't do.
 */
export function GsapReveal({
  children,
  className,
  staggerSelector,
  direction = 'up',
  distance = 28,
  start = 'top 82%',
}: GsapRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      // No animation at all under reduced motion — jump straight to the final state.
      return;
    }

    // Hide until GSAP takes over, so there's no flash of the fully-visible,
    // unanimated section while the dynamic import resolves.
    el.style.visibility = 'hidden';
    let cancelled = false;
    let scrollTrigger: { kill: () => void } | undefined;

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !ref.current) return;
        el.style.visibility = '';

        const { x, y } = offsetFor(direction, distance);
        const tl = gsap.timeline({
          scrollTrigger: { trigger: el, start, once: true },
        });
        tl.fromTo(
          el,
          { opacity: 0, x, y },
          { opacity: 1, x: 0, y: 0, duration: 0.7, ease: EASE_CALM, clearProps: 'transform' },
        );

        if (staggerSelector) {
          const items = ref.current.querySelectorAll(staggerSelector);
          if (items.length) {
            tl.fromTo(
              items,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.5, ease: EASE_CALM, stagger: 0.08, clearProps: 'transform' },
              '-=0.35',
            );
          }
        }

        scrollTrigger = tl.scrollTrigger ?? undefined;
      })
      .catch(() => {
        // Dynamic import failed (offline, blocked chunk, etc.) — don't leave the section hidden.
        if (ref.current) ref.current.style.visibility = '';
      });

    return () => {
      cancelled = true;
      scrollTrigger?.kill();
      if (el) el.style.visibility = '';
    };
    // staggerSelector/direction/distance/start are passed as literals by each
    // call site and never change across a mount, so this only needs to run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
