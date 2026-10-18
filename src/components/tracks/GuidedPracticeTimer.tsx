import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface GuidedPracticeTimerProps {
  onComplete: () => void;
  onCancel: () => void;
  exerciseText?: string;
  /** The lesson's own exercise. When given, the practice walks through its steps. */
  exercise?: { name: string; purpose?: string; instructions: string[] | string };
  duration?: number; // in seconds, default 120
}

const GUIDANCE_TIMES = [0, 15, 30, 45, 60, 75, 90, 105] as const;

const MILESTONES = [30, 60, 90, 120];

export function GuidedPracticeTimer({ 
  onComplete, 
  onCancel, 
  exerciseText,
  exercise,
  duration = 120 
}: GuidedPracticeTimerProps) {
  const { t } = useTranslation(['tracks', 'common']);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(true);
  const [currentMessageTime, setCurrentMessageTime] = useState<typeof GUIDANCE_TIMES[number]>(GUIDANCE_TIMES[0]);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [showCompletionPrompt, setShowCompletionPrompt] = useState(false);

  const steps: string[] = exercise
    ? (Array.isArray(exercise.instructions)
        ? exercise.instructions
        : String(exercise.instructions).split(/\\n|\n/)).map((x) => String(x).trim()).filter(Boolean)
    : [];
  const elapsed = duration - timeLeft;
  const perStep = steps.length ? duration / steps.length : duration;
  const stepIndex = steps.length ? Math.min(steps.length - 1, Math.floor(elapsed / perStep)) : 0;
  const nextStep = () => {
    if (!steps.length) return;
    if (stepIndex >= steps.length - 1) { setTimeLeft(0); setShowCompletionPrompt(true); return; }
    setTimeLeft(Math.max(1, Math.round(duration - perStep * (stepIndex + 1))));
  };
  const progress = (elapsed / duration) * 100;

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setShowCompletionPrompt(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  // Update guidance message based on elapsed time
  useEffect(() => {
    const applicableTimes = GUIDANCE_TIMES.filter(time => time <= elapsed);
    if (applicableTimes.length > 0) {
      const latestTime = applicableTimes[applicableTimes.length - 1];
      setCurrentMessageTime(latestTime);
    }
  }, [elapsed]);

  const currentMessage = steps.length ? steps[stepIndex] : t(`guidedPracticeTimer.guidance.t${currentMessageTime}`);

  // Breathing animation cycle (4s inhale, 2s hold, 4s exhale)
  useEffect(() => {
    if (!isRunning) return;

    const breathCycle = () => {
      setBreathPhase('inhale');
      setTimeout(() => setBreathPhase('hold'), 4000);
      setTimeout(() => setBreathPhase('exhale'), 6000);
    };

    breathCycle();
    const interval = setInterval(breathCycle, 10000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const handleComplete = () => {
    onComplete();
  };

  if (showCompletionPrompt) {
    return (
      <Card className="animate-scale-in bg-card border-primary/20">
        <CardContent className="pt-6 pb-8 text-center space-y-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="w-20 h-20 mx-auto rounded-full bg-primary/20 flex items-center justify-center"
          >
            <Check className="h-10 w-10 text-primary" />
          </motion.div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-foreground">{t('guidedPracticeTimer.practiceComplete')}</h3>
            <p className="text-muted-foreground">
              {t('guidedPracticeTimer.stayedPresent', { minutes: Math.floor(duration / 60) })}
            </p>
          </div>

          <Button onClick={handleComplete} className="w-full max-w-xs">
            {t('common:actions.continue')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-scale-in bg-card border-primary/20">
      <CardContent className="pt-6 pb-8 space-y-6">
        {/* Exercise text if provided */}
        {exercise ? (
          <div className="text-center px-4 space-y-1">
            <p className="text-xs uppercase tracking-wide text-primary font-semibold">{exercise.name}</p>
            {exercise.purpose && <p className="text-sm text-muted-foreground leading-relaxed">{exercise.purpose}</p>}
            {steps.length > 0 && <p className="text-xs text-muted-foreground">{t('guidedPracticeTimer.stepOf', { current: stepIndex + 1, total: steps.length, defaultValue: 'Step {{current}} of {{total}}' })}</p>}
          </div>
        ) : exerciseText && (
          <div className="text-center px-4">
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {exerciseText}
            </p>
          </div>
        )}

        {/* Timer with breathing animation */}
        <div className="relative w-40 h-40 mx-auto">
          {/* Breathing circle animation */}
          <motion.div
            className="absolute inset-2 rounded-full bg-primary/10"
            animate={{
              scale: breathPhase === 'inhale' ? 1.15 : breathPhase === 'hold' ? 1.15 : 1,
              opacity: breathPhase === 'exhale' ? 0.5 : 0.8
            }}
            transition={{
              duration: breathPhase === 'inhale' ? 4 : breathPhase === 'hold' ? 2 : 4,
              ease: "easeInOut"
            }}
          />

          {/* Progress ring */}
          <svg className="w-full h-full transform -rotate-90 relative z-10">
            <circle
              cx="80"
              cy="80"
              r="72"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-muted/20"
            />
            <circle
              cx="80"
              cy="80"
              r="72"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 72}`}
              strokeDashoffset={`${2 * Math.PI * 72 * (1 - progress / 100)}`}
              className="text-primary transition-all duration-1000"
              strokeLinecap="round"
            />
          </svg>

          {/* Timer display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
            <span className="text-3xl font-mono font-semibold text-foreground">
              {formatTime(timeLeft)}
            </span>
            <span className="text-xs text-muted-foreground capitalize mt-1">
              {breathPhase === 'inhale' ? t('guidedPracticeTimer.breatheIn') :
               breathPhase === 'hold' ? t('guidedPracticeTimer.hold') :
               t('guidedPracticeTimer.breatheOut')}
            </span>
          </div>
        </div>

        {/* Milestones */}
        <div className="flex justify-center gap-2">
          {MILESTONES.filter(m => m <= duration).map((milestone) => (
            <div
              key={milestone}
              className={`w-2 h-2 rounded-full transition-colors ${
                elapsed >= milestone ? 'bg-primary' : 'bg-muted/30'
              }`}
            />
          ))}
        </div>

        {/* Guidance message */}
        <AnimatePresence mode="wait">
          <motion.p
            key={currentMessage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={steps.length ? "text-center text-base text-foreground leading-relaxed min-h-[3.5rem] px-4" : "text-center text-lg text-muted-foreground italic min-h-[3.5rem] px-4"}
          >
            {currentMessage}
          </motion.p>
        </AnimatePresence>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">

          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsRunning(!isRunning)}
            className="h-14 w-14 rounded-full"
          >
            {isRunning ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6" />
            )}
          </Button>
          
          {steps.length > 0 && (
            <Button variant="outline" onClick={nextStep} className="rounded-full">
              {stepIndex >= steps.length - 1 ? t('guidedPracticeTimer.finish', 'Finish') : t('guidedPracticeTimer.nextStep', 'Next step')}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-10 w-10 rounded-full text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground text-center">
          {t('guidedPracticeTimer.noPressure')}
        </p>
      </CardContent>
    </Card>
  );
}
