/** Shared calm motion for onboarding: soft ease-out, small distances. */
export const CALM_EASE = [0.25, 0.8, 0.25, 1] as const;

/** Steps glide in the direction of travel (custom = +1 forward, -1 back). */
export const stepMotion = {
  variants: {
    enter: (dir: number) => ({ opacity: 0, x: dir * 12 }),
    center: { opacity: 1, x: 0, transition: { duration: 0.6, ease: CALM_EASE } },
    exit: (dir: number) => ({ opacity: 0, x: dir * -8, transition: { duration: 0.3, ease: CALM_EASE } }),
  },
  initial: 'enter',
  animate: 'center',
  exit: 'exit',
};

/** Step photos fade in with a very slow settle. */
export const photoMotion = {
  initial: { opacity: 0, scale: 1.03 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0 },
  transition: { opacity: { duration: 0.9, ease: CALM_EASE }, scale: { duration: 7, ease: CALM_EASE } },
};
