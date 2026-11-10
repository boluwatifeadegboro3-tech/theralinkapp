import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { easeCalm, easeOut } from '@/lib/motion';

interface CompletionCheckProps {
  /** Overall square size in px. */
  size?: number;
  className?: string;
  /** e.g. { color: accentColor } — the mark's stroke uses currentColor. */
  style?: CSSProperties;
  /** Accessible label; the mark is otherwise decorative (aria-hidden). */
  label?: string;
}

/**
 * A subtle, professional completion mark: a circle settles in, then a
 * checkmark draws across it. Used wherever a Moment or Toolkit exercise
 * finishes, in place of a static CheckCircle icon or plain text.
 *
 * This is a framer-motion fallback for a true Lottie animation. lottie-react
 * is installed (Phase 0) and this is its intended first use, but this
 * session's network policy blocks lottiefiles.com and its asset hosts
 * (lottie.host, assets.lottiefiles.com all return connect_rejected / 403
 * from the egress proxy), so no Lottie JSON could be sourced or reviewed for
 * license/tone here. A hand-built Motion SVG keeps the same calm,
 * understated feel without an unreviewed third-party asset.
 *
 * Reduced motion gets the fully-drawn mark instantly, no animation attempt.
 */
export function CompletionCheck({ size = 56, className, style, label }: CompletionCheckProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden={!label}
        role={label ? 'img' : undefined}
        aria-label={label}
        className={className}
        style={style}
      >
        <circle cx="28" cy="28" r="26" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
        <path
          d="M18 28.5L24.5 35L38.5 20.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden={!label}
      role={label ? 'img' : undefined}
      aria-label={label}
      className={className}
      style={style}
      initial="hidden"
      animate="visible"
    >
      <motion.circle
        cx="28"
        cy="28"
        r="26"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2.5"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1 },
        }}
        transition={{ duration: 0.5, ease: easeCalm }}
      />
      <motion.path
        d="M18 28.5L24.5 35L38.5 20.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        variants={{
          hidden: { pathLength: 0, opacity: 0 },
          visible: { pathLength: 1, opacity: 1 },
        }}
        transition={{ duration: 0.4, ease: easeOut, delay: 0.35 }}
      />
    </motion.svg>
  );
}
