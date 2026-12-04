import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { haptics } from '@/utils/haptics';

interface InterruptPhaseProps {
  onComplete: () => void;
}

export function InterruptPhase({ onComplete }: InterruptPhaseProps) {
  const { t } = useTranslation('emergency');
  const [count, setCount] = useState(5);

  useEffect(() => {
    haptics.strongBurst();
  }, []);

  useEffect(() => {
    if (count <= 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setCount(c => c - 1);
      haptics.tap();
    }, 2000);

    return () => clearTimeout(timer);
  }, [count, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background px-6 pb-8 select-none">
      {/* Countdown */}
      <motion.div
        key={count}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="mb-12"
      >
        {count > 0 ? (
          <span className="text-8xl font-light text-foreground tabular-nums">
            {count}
          </span>
        ) : null}
      </motion.div>

      {/* Neutral label */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
        className="text-lg text-muted-foreground text-center font-light tracking-wide"
      >
        {t('interruptPhase.thisIsASpiral', 'This is a spiral.')}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="text-sm text-muted-foreground/60 text-center mt-2"
      >
        {t('interruptPhase.youAreHere', 'You are here.')}
      </motion.p>
    </div>
  );
}
