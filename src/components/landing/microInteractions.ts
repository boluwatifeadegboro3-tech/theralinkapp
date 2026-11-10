import type { CSSProperties } from 'react';
import { duration, easeSnap } from '@/lib/motion';

/**
 * Hover/press micro-interactions for the landing nav and CTAs, built from the
 * Phase 0 Motion tokens (`duration.fast` / `easeSnap`) rather than hand-rolled
 * values — this is deliberately plain CSS/inline-style, not GSAP: GSAP is for
 * the scroll choreography in `GsapReveal`/`EditorialHero`, Motion's tokens are
 * for hover/press, per the platform animation plan.
 *
 * Spread `tapStyle` alongside an element's existing inline `style`, and add
 * `tapScaleClass` to its `className` for the press-down feel.
 */
export const tapStyle: CSSProperties = {
  transitionDuration: `${duration.fast * 1000}ms`,
  transitionTimingFunction: `cubic-bezier(${easeSnap.join(',')})`,
};

/**
 * A small, calm press-scale — no bounce/overshoot, matching easeSnap's character.
 * `motion-reduce:active:scale-100` mirrors the same convention already used by
 * the shared Button component (src/components/ui/button.tsx) to fully cancel
 * the scale under reduced motion, not just speed it up.
 */
export const tapScaleClass = 'active:scale-[0.97] motion-reduce:active:scale-100';
