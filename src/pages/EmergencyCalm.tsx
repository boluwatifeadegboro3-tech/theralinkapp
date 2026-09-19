import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';

type SequenceType = 'breathing' | 'grounding' | 'body-scan';

interface SequenceStep {
  instruction: string;
  duration: number; // seconds
  breatheIn?: boolean;
  breatheOut?: boolean;
  hold?: boolean;
}

const BREATHING_SEQUENCE: SequenceStep[] = [
  { instruction: 'Breathe in slowly...', duration: 4, breatheIn: true },
  { instruction: 'Hold...', duration: 4, hold: true },
  { instruction: 'Breathe out slowly...', duration: 6, breatheOut: true },
  { instruction: 'Breathe in slowly...', duration: 4, breatheIn: true },
  { instruction: 'Hold...', duration: 4, hold: true },
  { instruction: 'Breathe out slowly...', duration: 6, breatheOut: true },
  { instruction: 'Breathe in slowly...', duration: 4, breatheIn: true },
  { instruction: 'Hold...', duration: 4, hold: true },
  { instruction: 'Breathe out slowly...', duration: 6, breatheOut: true },
  { instruction: 'You are safe. You are here.', duration: 4 },
];

const GROUNDING_SEQUENCE: SequenceStep[] = [
  { instruction: 'Look around. Name 5 things you can see.', duration: 10 },
  { instruction: 'Touch something near you. Notice 4 textures.', duration: 8 },
  { instruction: 'Listen. Notice 3 sounds around you.', duration: 8 },
  { instruction: 'Notice 2 things you can smell.', duration: 6 },
  { instruction: 'Notice 1 thing you can taste.', duration: 5 },
  { instruction: 'You are grounded. You are present.', duration: 4 },
];

const BODY_SCAN_SEQUENCE: SequenceStep[] = [
  { instruction: 'Feel your feet on the ground.', duration: 5 },
  { instruction: 'Relax your legs. Let them be heavy.', duration: 5 },
  { instruction: 'Soften your belly. Release tension.', duration: 5 },
  { instruction: 'Drop your shoulders down.', duration: 5 },
  { instruction: 'Unclench your jaw.', duration: 4 },
  { instruction: 'Relax your forehead.', duration: 4 },
  { instruction: 'Your body is settling.', duration: 5 },
];

const SEQUENCES: Record<SequenceType, SequenceStep[]> = {
  'breathing': BREATHING_SEQUENCE,
  'grounding': GROUNDING_SEQUENCE,
  'body-scan': BODY_SCAN_SEQUENCE,
};

export default function EmergencyCalm() {
  usePageMeta(PAGE_META.emergencyCalm);
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const [searchParams] = useSearchParams();
  const [selectedSequence, setSelectedSequence] = useState<SequenceType | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);

  // Auto-start sequence if ?start=... is passed (smart-routed from Moments).
  // Keyed on the param value itself, not just mount: navigating here again
  // with a different ?start= while the page is already mounted (React
  // Router doesn't remount for a same-path query change) must still
  // re-trigger the new sequence.
  const startParam = searchParams.get('start');
  useEffect(() => {
    if (startParam === 'breathing' || startParam === 'grounding' || startParam === 'body-scan') {
      setSelectedSequence(startParam);
      setCurrentStep(0);
      setIsPlaying(true);
      setCompleted(false);
    }
  }, [startParam]);

  const sequence = selectedSequence ? SEQUENCES[selectedSequence] : null;
  const step = sequence && currentStep < sequence.length ? sequence[currentStep] : null;

  // Handle step progression
  useEffect(() => {
    if (!isPlaying || !step) return;

    setTimeRemaining(step.duration);

    const stepTimer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Move to next step
          if (sequence && currentStep < sequence.length - 1) {
            setCurrentStep((prev) => prev + 1);
          } else {
            setIsPlaying(false);
            setCompleted(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(stepTimer);
  }, [isPlaying, currentStep, step, sequence]);

  const startSequence = (type: SequenceType) => {
    setSelectedSequence(type);
    setCurrentStep(0);
    setIsPlaying(true);
    setCompleted(false);
  };

  const handleExit = () => {
    // Not a plain navigate(-1): when this page was opened from a check-in's
    // recommended steps, goBack() returns to that step list instead of
    // wherever browser history happens to land (often the start of the
    // check-in, forcing it to restart from scratch).
    goBack();
  };

  const resetAndChoose = () => {
    setSelectedSequence(null);
    setCurrentStep(0);
    setIsPlaying(false);
    setCompleted(false);
  };

  // Selection screen
  if (!selectedSequence) {
    return (
      <div className="min-h-dvh bg-background flex flex-col items-center justify-center p-6">
        <button
          onClick={handleExit}
          className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Exit calming exercise"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="max-w-md w-full text-center space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">You're safe here</h1>
            <p className="text-muted-foreground">Choose what feels right for you now.</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => startSequence('breathing')}
              aria-label="Start Breathing Reset: 60 seconds of paced breathing"
              className="w-full p-6 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors text-left"
            >
              <h3 className="font-semibold text-foreground mb-1">Breathing Reset</h3>
              <p className="text-sm text-muted-foreground">60 seconds of paced breathing</p>
            </button>

            <button
              onClick={() => startSequence('grounding')}
              aria-label="Start 5-4-3-2-1 Grounding: sensory awareness exercise"
              className="w-full p-6 rounded-xl bg-secondary/10 border border-secondary/20 hover:bg-secondary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors text-left"
            >
              <h3 className="font-semibold text-foreground mb-1">5-4-3-2-1 Grounding</h3>
              <p className="text-sm text-muted-foreground">Sensory awareness exercise</p>
            </button>

            <button
              onClick={() => startSequence('body-scan')}
              aria-label="Start Quick Body Scan: release tension in 45 seconds"
              className="w-full p-6 rounded-xl bg-accent/50 border border-border hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors text-left"
            >
              <h3 className="font-semibold text-foreground mb-1">Quick Body Scan</h3>
              <p className="text-sm text-muted-foreground">Release tension in 45 seconds</p>
            </button>
          </div>

          <button
            onClick={() => navigate('/thera?from=emergency_calm')}
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md py-1"
          >
            <MessageCircle className="h-4 w-4" />
            Want to talk it through instead?
          </button>
        </div>
      </div>
    );
  }

  // Completed screen
  if (completed) {
    return (
      <div className="min-h-dvh bg-background flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center mx-auto"
          >
            <span className="text-4xl">✓</span>
          </motion.div>

          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2">You did it</h2>
            <p className="text-muted-foreground">
              Take a moment. You are here. You are okay.
            </p>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={resetAndChoose}
            >
              Try Another Exercise
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={handleExit}
            >
              I'm Feeling Better
            </Button>
            <button
              onClick={() => navigate('/thera?from=emergency_calm')}
              className="w-full flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md py-1"
            >
              <MessageCircle className="h-4 w-4" />
              Still struggling? Talk it through
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active sequence screen
  return (
    <div className="min-h-dvh bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Exit button */}
      <button
        onClick={handleExit}
        className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground transition-colors z-10"
        aria-label="Exit calming exercise"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Breathing animation circle */}
      {step?.breatheIn || step?.breatheOut || step?.hold ? (
        <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          initial={false}
        >
          <motion.div
            className="rounded-full bg-primary/10 border-2 border-primary/30"
            animate={{
              scale: step.breatheIn ? [1, 1.5] : step.breatheOut ? [1.5, 1] : 1.5,
              opacity: step.hold ? 0.8 : 0.4,
            }}
            transition={{
              duration: step.duration,
              ease: 'easeInOut',
            }}
            style={{ width: 200, height: 200 }}
          />
        </motion.div>
      ) : null}

      {/* Main content */}
      <div className="max-w-md w-full text-center space-y-8 z-10">
        {/* Progress indicator */}
        <div className="flex justify-center gap-1">
          {sequence?.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full transition-colors ${
                idx === currentStep
                  ? 'bg-primary'
                  : idx < currentStep
                  ? 'bg-primary/50'
                  : 'bg-muted-foreground/30'
              }`}
            />
          ))}
        </div>

        {/* Instruction */}
        <AnimatePresence mode="wait">
          <motion.h2
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="text-2xl md:text-3xl font-semibold text-foreground leading-relaxed"
          >
            {step?.instruction}
          </motion.h2>
        </AnimatePresence>

        {/* Timer */}
        <div className="text-4xl font-light text-muted-foreground">
          {timeRemaining}
        </div>
      </div>
    </div>
  );
}
