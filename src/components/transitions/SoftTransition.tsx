import { ReactNode } from 'react';
import { motion, useReducedMotion, Transition } from 'framer-motion';

interface SoftTransitionProps {
  children: ReactNode;
  /** "crisis" → 250ms instead of 400ms. Still soft, never instant. */
  intent?: 'default' | 'crisis';
  /** When closing a Moment back to Home, exit lifts gently (scale up, translate up). */
  releaseOnExit?: boolean;
  className?: string;
}

const EASE: Transition['ease'] = [0.25, 0.1, 0.25, 1];

/**
 * Wrap any screen, modal, or major surface to give it Theralink's
 * calm 400ms fade + soft scale + subtle slide opening.
 * Use AnimatePresence at the route boundary for cross-fades.
 */
export function SoftTransition({
  children,
  intent = 'default',
  releaseOnExit = false,
  className,
}: SoftTransitionProps) {
  const reduce = useReducedMotion();
  const duration = intent === 'crisis' ? 0.25 : 0.4;

  if (reduce) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className={className}
        style={{ willChange: 'opacity' }}
      >
        {children}
      </motion.div>
    );
  }

  // Default arrival mirrors the inline loader: opacity 0→1, translateY 8px→0
  // over 400ms ease-out. `releaseOnExit` keeps the gentle lift used on
  // Moment screens; otherwise we keep the exit subtle and motion-light.
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        releaseOnExit
          ? { opacity: 0, scale: 1.02, y: -6 }
          : { opacity: 0, y: 4 }
      }
      transition={{ duration, ease: EASE, exit: { duration: 0.2, ease: 'easeOut' } } as Transition}
      className={className}
      style={{ willChange: 'opacity, transform' }}
    >
      {children}
    </motion.div>
  );
}

