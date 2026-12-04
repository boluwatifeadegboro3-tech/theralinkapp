import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { haptics } from '@/utils/haptics';

interface RegulatePhaseProps {
  onComplete: () => void;
}

const INHALE_DURATION = 4;
// No breath-hold: holding can worsen panic and dizziness, so the out-breath
// is paced instead (matches every other calm flow in the app).
const HOLD_DURATION = 0;
const EXHALE_DURATION = 6;
const CYCLE_DURATION = INHALE_DURATION + HOLD_DURATION + EXHALE_DURATION;
const TOTAL_CYCLES = 7;

type BreathState = 'inhale' | 'hold' | 'exhale';

export function RegulatePhase({ onComplete }: RegulatePhaseProps) {
  const { t } = useTranslation('emergency');
  const [breathState, setBreathState] = useState<BreathState>('inhale');
  const [elapsed, setElapsed] = useState(0);
  const cycle = Math.floor(elapsed / CYCLE_DURATION);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      // Time with the screen off or the app in the background does not count.
      if (document.visibilityState === 'hidden') return;
      setElapsed(e => e + 1);
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    const cycleElapsed = elapsed % CYCLE_DURATION;

    if (cycleElapsed === 0 && elapsed > 0) {
      const newCycle = Math.floor(elapsed / CYCLE_DURATION);
      if (newCycle >= TOTAL_CYCLES) {
        clearInterval(intervalRef.current);
        haptics.complete();
        onComplete();
        return;
      }
    }

    if (cycleElapsed < INHALE_DURATION) {
      if (breathState !== 'inhale') {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- paired with a real external side effect (haptic feedback) that must only fire on the breath-phase transition, not every render
        setBreathState('inhale');
        haptics.breatheIn();
      }
    } else if (cycleElapsed < INHALE_DURATION + HOLD_DURATION) {
      if (breathState !== 'hold') {
        setBreathState('hold');
      }
    } else {
      if (breathState !== 'exhale') {
        setBreathState('exhale');
        haptics.breatheOut();
      }
    }
  }, [elapsed, breathState, onComplete]);

  const getInstruction = () => {
    switch (breathState) {
      case 'inhale': return t('regulatePhase.breatheIn', 'Breathe in');
      case 'hold': return t('regulatePhase.hold', 'Hold');
      case 'exhale': return t('regulatePhase.breatheOut', 'Breathe out');
    }
  };

  const getScale = () => {
    switch (breathState) {
      case 'inhale': return 1.4;
      case 'hold': return 1.4;
      case 'exhale': return 0.8;
    }
  };

  const getDuration = () => {
    switch (breathState) {
      case 'inhale': return INHALE_DURATION;
      case 'hold': return HOLD_DURATION;
      case 'exhale': return EXHALE_DURATION;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 pb-8 flex-1 min-h-full">
      {/* Breathing circle */}
      {/* Starts small and grows on the very first frame so the circle is
          visibly moving the instant this screen opens. During the hold it
          keeps a slow, gentle pulse instead of freezing. */}
      <motion.div
        initial={{ scale: 0.8 }}
        animate={breathState === 'hold' ? { scale: [1.4, 1.46, 1.4] } : { scale: getScale() }}
        transition={
          breathState === 'hold'
            ? { duration: HOLD_DURATION, ease: 'easeInOut' }
            : { duration: getDuration(), ease: 'easeInOut' }
        }
        className="w-32 h-32 rounded-full bg-primary/20 border-2 border-primary/40 flex items-center justify-center mb-12"
      >
        <motion.div
          initial={{ scale: 0.56 }}
          animate={breathState === 'hold' ? { scale: [0.98, 1.05, 0.98] } : { scale: getScale() * 0.7 }}
          transition={{ duration: getDuration(), ease: 'easeInOut' }}
          className="w-16 h-16 rounded-full bg-primary/30"
        />
      </motion.div>
      <p className="text-sm text-muted-foreground tabular-nums -mt-8 mb-6">
        {getDuration() - (breathState === 'inhale' ? elapsed % CYCLE_DURATION : breathState === 'hold' ? (elapsed % CYCLE_DURATION) - INHALE_DURATION : (elapsed % CYCLE_DURATION) - INHALE_DURATION - HOLD_DURATION)}
      </p>

      {/* Instruction */}
      <motion.p
        key={breathState}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-lg text-foreground font-light tracking-wide"
      >
        {getInstruction()}
      </motion.p>

      {/* Cycle indicator */}
      <div className="flex gap-2 mt-8">
        {Array.from({ length: TOTAL_CYCLES }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-colors ${
              i <= cycle ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
