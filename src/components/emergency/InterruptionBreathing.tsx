import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { haptics } from '@/utils/haptics';

interface InterruptionBreathingProps {
  onComplete: () => void;
  duration?: number; // in seconds, default 60
}

const BREATH_CYCLE = [
  { phase: 'in', instruction: 'Breathe in...', duration: 4 },
  { phase: 'hold', instruction: 'Hold...', duration: 4 },
  { phase: 'out', instruction: 'Breathe out...', duration: 6 },
];

const TOTAL_CYCLE_DURATION = BREATH_CYCLE.reduce((sum, step) => sum + step.duration, 0);

export function InterruptionBreathing({ onComplete, duration = 60 }: InterruptionBreathingProps) {
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [count, setCount] = useState(BREATH_CYCLE[0].duration);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [totalTimeRemaining, setTotalTimeRemaining] = useState(duration);

  const currentPhase = BREATH_CYCLE[currentPhaseIndex];
  const totalCycles = Math.ceil(duration / TOTAL_CYCLE_DURATION);

  // Trigger haptics based on phase
  useEffect(() => {
    if (currentPhase.phase === 'in') {
      haptics.breatheIn();
    } else if (currentPhase.phase === 'out') {
      haptics.breatheOut();
    }
  }, [currentPhase.phase, currentPhaseIndex]);

  // Countdown timer for current phase
  useEffect(() => {
    if (count <= 0) {
      // Move to next phase
      const nextIndex = (currentPhaseIndex + 1) % BREATH_CYCLE.length;
      
      if (nextIndex === 0) {
        // Completed a full cycle
        setCyclesCompleted(prev => prev + 1);
      }
      
      setCurrentPhaseIndex(nextIndex);
      setCount(BREATH_CYCLE[nextIndex].duration);
      return;
    }

    const timer = setTimeout(() => {
      setCount(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [count, currentPhaseIndex]);

  // Total time countdown
  useEffect(() => {
    if (totalTimeRemaining <= 0) {
      haptics.complete();
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setTotalTimeRemaining(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [totalTimeRemaining, onComplete]);

  // Calculate breathing circle scale
  const getScale = useCallback(() => {
    switch (currentPhase.phase) {
      case 'in':
        return 1.3;
      case 'hold':
        return 1.3;
      case 'out':
        return 1;
      default:
        return 1;
    }
  }, [currentPhase.phase]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-4">
      {/* Progress indicator */}
      <div className="text-sm text-muted-foreground mb-8">
        {Math.ceil(totalTimeRemaining / 60)} min {totalTimeRemaining % 60}s remaining
      </div>

      {/* Breathing circle */}
      <div className="relative w-48 h-48 mb-8">
        {/* Outer glow */}
        <motion.div
          className="absolute inset-0 bg-primary/10 rounded-full"
          animate={{
            scale: getScale(),
            opacity: currentPhase.phase === 'hold' ? 0.3 : 0.15,
          }}
          transition={{
            duration: currentPhase.duration,
            ease: 'easeInOut',
          }}
        />
        
        {/* Inner circle */}
        <motion.div
          className="absolute inset-4 bg-primary/20 rounded-full flex items-center justify-center"
          animate={{
            scale: getScale(),
          }}
          transition={{
            duration: currentPhase.duration,
            ease: 'easeInOut',
          }}
        >
          {/* Count display */}
          <span className="text-5xl font-light text-primary">
            {count}
          </span>
        </motion.div>
      </div>

      {/* Instruction */}
      <AnimatePresence mode="wait">
        <motion.p
          key={currentPhase.instruction}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-xl text-foreground font-medium text-center"
        >
          {currentPhase.instruction}
        </motion.p>
      </AnimatePresence>

      {/* Cycle indicator */}
      <div className="flex gap-2 mt-8">
        {Array.from({ length: Math.min(totalCycles, 6) }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-colors ${
              i < cyclesCompleted ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
