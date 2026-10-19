import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Fades its content in as it scrolls into view and back out as it leaves,
 * so the landing page reads as one calm screen at a time. Works for tall
 * sections too: the fade happens only at the entering and leaving edges.
 * Reduced-motion users get the content with no animation.
 */
export function ScrollFade({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ['start end', 'start 65%'] });
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ['end 35%', 'end start'] });
  const opacity = useTransform([enter, leave], ([a, b]: number[]) => Math.min(a, 1 - b));
  const y = useTransform([enter, leave], ([a, b]: number[]) => (1 - a) * 28 - b * 28);

  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div ref={ref} className={className} style={{ opacity, y, willChange: 'opacity, transform' }}>
      {children}
    </motion.div>
  );
}
