import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Hand, Ear, Heart } from 'lucide-react';
import { haptics } from '@/utils/haptics';

interface InterruptionGroundingProps {
  onComplete: () => void;
}

const GROUNDING_STEPS = [
  {
    sense: 'see',
    icon: Eye,
    count: 5,
    instruction: 'Name 5 things you can see',
    duration: 12,
  },
  {
    sense: 'touch',
    icon: Hand,
    count: 4,
    instruction: 'Name 4 things you can touch',
    duration: 10,
  },
  {
    sense: 'hear',
    icon: Ear,
    count: 3,
    instruction: 'Name 3 things you can hear',
    duration: 8,
  },
  {
    sense: 'feel',
    icon: Hand,
    count: 2,
    instruction: 'Name 2 things you can smell',
    duration: 6,
  },
  {
    sense: 'ground',
    icon: Heart,
    count: 1,
    instruction: 'Name 1 thing you can taste',
    duration: 5,
  },
];

export function InterruptionGrounding({ onComplete }: InterruptionGroundingProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(GROUNDING_STEPS[0].duration);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const currentStep = GROUNDING_STEPS[currentStepIndex];
  const totalSteps = GROUNDING_STEPS.length;
  const Icon = currentStep.icon;

  // Haptic on step change
  useEffect(() => {
    haptics.tap();
  }, [currentStepIndex]);

  // Timer for current step
  useEffect(() => {
    if (isTransitioning) return;

    if (timeRemaining <= 0) {
      if (currentStepIndex < totalSteps - 1) {
        // Move to next step
        setIsTransitioning(true);
        setTimeout(() => {
          setCurrentStepIndex(prev => prev + 1);
          setTimeRemaining(GROUNDING_STEPS[currentStepIndex + 1].duration);
          setIsTransitioning(false);
        }, 500);
      } else {
        // All steps complete
        haptics.complete();
        onComplete();
      }
      return;
    }

    const timer = setTimeout(() => {
      setTimeRemaining(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeRemaining, currentStepIndex, totalSteps, onComplete, isTransitioning]);

  // Calculate total time remaining
  const totalTimeRemaining = GROUNDING_STEPS.slice(currentStepIndex).reduce(
    (sum, step, i) => sum + (i === 0 ? timeRemaining : step.duration),
    0
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-4">
      {/* Progress indicator */}
      <div className="text-sm text-muted-foreground mb-8">
        {Math.ceil(totalTimeRemaining)}s remaining
      </div>

      {/* Step progress */}
      <div className="flex gap-3 mb-8">
        {GROUNDING_STEPS.map((step, i) => (
          <div
            key={step.sense}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              i < currentStepIndex
                ? 'bg-primary text-primary-foreground'
                : i === currentStepIndex
                ? 'bg-primary/20 text-primary ring-2 ring-primary'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            {step.count}
          </div>
        ))}
      </div>

      {/* Current sense icon */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep.sense}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6"
        >
          <Icon className="w-12 h-12 text-primary" />
        </motion.div>
      </AnimatePresence>

      {/* Instruction */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep.instruction}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="text-center"
        >
          <p className="text-xl text-foreground font-medium mb-2">
            {currentStep.instruction}
          </p>
          <p className="text-muted-foreground">
            Take your time. Say them out loud or in your mind.
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Timer bar */}
      <div className="w-full max-w-xs mt-8">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: '100%' }}
            animate={{
              width: `${(timeRemaining / currentStep.duration) * 100}%`,
            }}
            transition={{ duration: 0.5, ease: 'linear' }}
          />
        </div>
      </div>
    </div>
  );
}
