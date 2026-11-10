/**
 * Shared motion tokens for Theralink.
 * Use these instead of hand-rolled easings/durations so movement feels consistent.
 */

// Calming, iOS-style ease — soft entry, gentle settle. Good default.
export const easeCalm = [0.22, 0.61, 0.36, 1] as const;
// Snappier ease for taps, toggles, dismissals.
export const easeSnap = [0.32, 0.72, 0.28, 1] as const;
// Standard "out" for reveals.
export const easeOut = [0.16, 1, 0.3, 1] as const;

export const duration = {
  instant: 0.12,
  fast: 0.2,
  base: 0.32,
  slow: 0.5,
  breathe: 0.9,
} as const;

/** Standard fade + rise for cards, list items, page sections. */
export const riseIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 4 },
  transition: { duration: duration.base, ease: easeCalm },
};

/** Gentle fade only — for backgrounds, scrims, tooltips. */
export const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: duration.fast, ease: easeCalm },
};

/** Modal / sheet appearance. */
export const scaleIn = {
  initial: { opacity: 0, scale: 0.97 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: duration.base, ease: easeCalm },
};

/** Stagger children when animating lists. */
export const stagger = (delayChildren = 0.04, staggerChildren = 0.05) => ({
  animate: { transition: { delayChildren, staggerChildren } },
});

/** Fade + small rise for route/section-level transitions — like riseIn but for bigger visual units. */
export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 6 },
  transition: { duration: duration.slow, ease: easeCalm },
};

/**
 * Repeating inhale/hold/exhale scale cycle for breathing visuals (e.g. BreathingVisual).
 * Built on duration.breathe; durations here are relative defaults — callers passing their
 * own phase timings should build a transition of this same shape instead.
 */
export const breathe = {
  animate: { scale: [1, 1.25, 1.25, 1] },
  transition: {
    duration: duration.breathe * 4,
    times: [0, 0.4, 0.6, 1],
    ease: easeCalm,
    repeat: Infinity,
  },
};

/** Expand + fade in downward — for form validation messages, toasts. */
export const slideDown = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: duration.fast, ease: easeCalm },
};

/** Collapse + fade out upward — counterpart to slideDown for dismissal. */
export const slideUp = {
  initial: { height: "auto", opacity: 1 },
  animate: { height: 0, opacity: 0 },
  transition: { duration: duration.fast, ease: easeCalm },
};
