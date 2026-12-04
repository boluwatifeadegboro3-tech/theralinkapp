import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { haptics } from '@/utils/haptics';
import { Button } from '@/components/ui/button';

interface InterruptPhaseProps {
  onComplete: () => void;
}

/**
 * The landing screen of a spiral session.
 *
 * It slows things down for a moment, but it never holds anyone there: the
 * countdown is short and there is always a visible way to carry on straight
 * away. Someone who has already decided they need help should not have to
 * watch a timer before they can use it.
 */
export function InterruptPhase({ onComplete }: InterruptPhaseProps) {
  const { t } = useTranslation('emergency');
  const [count, setCount] = useState(3);

  useEffect(() => {
    haptics.strongBurst();
  }, []);

  useEffect(() => {
    if (count <= 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setCount((c) => c - 1);
      haptics.tap();
    }, 1200);

    return () => clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-full bg-background px-6 pb-8 select-none">
      <motion.div
        key={count}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="mb-10"
      >
        {count > 0 ? (
          <span className="text-7xl font-light text-foreground tabular-nums">{count}</span>
        ) : null}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 1 }}
        className="text-lg text-muted-foreground text-center font-light tracking-wide"
      >
        {t('interruptPhase.thisIsASpiral', 'This is a spiral.')}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="text-sm text-muted-foreground/60 text-center mt-2"
      >
        {t('interruptPhase.youAreHere', 'You are here.')}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
        className="mt-10"
      >
        <Button variant="outline" size="sm" onClick={onComplete} className="rounded-full gap-1.5">
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          {t('interruptPhase.continueNow', 'Continue now')}
        </Button>
      </motion.div>
    </div>
  );
}
