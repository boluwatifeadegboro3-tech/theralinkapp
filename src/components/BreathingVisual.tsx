import type { CSSProperties, ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { easeCalm } from '@/lib/motion';

type Phase = 'inhale' | 'hold' | 'exhale';

interface BreathingVisualProps {
  /**
   * 'scale' — a single circle that grows on inhale, holds, and shrinks on
   * exhale (Overwhelmed, Anxious). 'pulse' — two staggered expanding rings,
   * looping continuously (Panicky's ambient ripple).
   */
  variant?: 'scale' | 'pulse';
  /** Current breath phase. Required for 'scale'; ignored for 'pulse', which loops on its own. */
  phase?: Phase;
  /** Seconds the inhale takes to grow/expand. Also used as 'pulse' ring stagger. */
  inhaleSeconds: number;
  /** Seconds held at full size before exhaling. No-op for 'pulse'. Defaults to 0. */
  holdSeconds?: number;
  /** Seconds the exhale takes to shrink/settle. */
  exhaleSeconds: number;
  /** Circle diameter at rest (px), or ring diameter for 'pulse'. */
  restSize?: number;
  /** Circle diameter at full inhale (px). Ignored for 'pulse'. */
  activeSize?: number;
  /** Full CSS background value for the 'scale' circle's fill, e.g. a radial-gradient string. */
  fill?: string;
  /** Full CSS color value for the circle/ring border, e.g. 'hsl(var(--sage) / 0.3)'. */
  borderColor?: string;
  /** Optional label rendered centered inside the circle (e.g. "Breathe in"). */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_FILL = 'radial-gradient(circle, hsl(var(--sage) / 0.22) 0%, hsl(var(--sage) / 0.06) 70%)';
const DEFAULT_BORDER = 'hsl(var(--sage) / 0.3)';

/**
 * Shared breathing animation for crisis-support Moments and breathing
 * exercises. Renders either a growing/shrinking circle ('scale') or looping
 * ripple rings ('pulse'), driven by framer-motion instead of hand-rolled CSS
 * keyframes, with a static, motion-safe fallback when reduced motion is on.
 * Callers own their own phase timing (effects/state); this component only
 * renders and animates for the phase and durations it's given.
 */
export function BreathingVisual({
  variant = 'scale',
  phase = 'inhale',
  inhaleSeconds,
  holdSeconds = 0,
  exhaleSeconds,
  restSize = 120,
  activeSize = 200,
  fill = DEFAULT_FILL,
  borderColor = DEFAULT_BORDER,
  children,
  className,
  style,
}: BreathingVisualProps) {
  const reduceMotion = useReducedMotion();

  if (variant === 'pulse') {
    const cycle = inhaleSeconds + exhaleSeconds;
    const stagger = inhaleSeconds;

    if (reduceMotion) {
      return (
        <div
          aria-hidden
          className={className}
          style={{
            width: restSize,
            height: restSize,
            borderRadius: '9999px',
            border: `1px solid ${borderColor}`,
            opacity: 0.4,
            ...style,
          }}
        />
      );
    }

    return (
      <div
        aria-hidden
        className={className}
        style={{ position: 'relative', width: restSize, height: restSize, ...style }}
      >
        {[0, 1].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full"
            style={{ border: `1px solid ${borderColor}` }}
            initial={{ scale: 0.5, opacity: 0.55 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{
              duration: cycle,
              ease: 'easeOut',
              repeat: Infinity,
              delay: i * stagger,
            }}
          />
        ))}
      </div>
    );
  }

  // 'scale' variant
  if (reduceMotion) {
    return (
      <div
        aria-hidden={!children}
        className={className}
        style={{
          width: restSize,
          height: restSize,
          borderRadius: '9999px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: fill,
          border: `1px solid ${borderColor}`,
          ...style,
        }}
      >
        {children}
      </div>
    );
  }

  const target = phase === 'exhale' ? restSize : activeSize;
  const phaseDuration =
    phase === 'inhale' ? inhaleSeconds : phase === 'hold' ? holdSeconds : exhaleSeconds;

  // The outer box is always the largest size, so the circle grows and
  // shrinks inside it without moving anything around it (buttons stay put).
  return (
    <div
      aria-hidden={!children}
      className={className}
      style={{ width: activeSize, height: activeSize, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
    >
    <motion.div
      initial={{ width: restSize, height: restSize }}
      animate={{ width: target, height: target }}
      transition={{ duration: phaseDuration, ease: easeCalm }}
      style={{
        borderRadius: '9999px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: fill,
        border: `1px solid ${borderColor}`,
        ...style,
      }}
    >
      {children}
    </motion.div>
    </div>
  );
}
