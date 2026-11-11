import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

type SequenceType = 'breathing' | 'grounding' | 'body-scan';

interface SequenceStep {
  instruction: string;
  duration: number; // seconds
  breatheIn?: boolean;
  breatheOut?: boolean;
  hold?: boolean;
}

const getSequences = (t: TFunction): Record<SequenceType, SequenceStep[]> => ({
  'breathing': [
    { instruction: t('sequencePage.breathing.breatheIn'), duration: 4, breatheIn: true },
    { instruction: t('sequencePage.breathing.hold'), duration: 4, hold: true },
    { instruction: t('sequencePage.breathing.breatheOut'), duration: 6, breatheOut: true },
    { instruction: t('sequencePage.breathing.breatheIn'), duration: 4, breatheIn: true },
    { instruction: t('sequencePage.breathing.hold'), duration: 4, hold: true },
    { instruction: t('sequencePage.breathing.breatheOut'), duration: 6, breatheOut: true },
    { instruction: t('sequencePage.breathing.breatheIn'), duration: 4, breatheIn: true },
    { instruction: t('sequencePage.breathing.hold'), duration: 4, hold: true },
    { instruction: t('sequencePage.breathing.breatheOut'), duration: 6, breatheOut: true },
    { instruction: t('sequencePage.breathing.safeHere'), duration: 4 },
  ],
  'grounding': [
    { instruction: t('sequencePage.grounding.see'), duration: 10 },
    { instruction: t('sequencePage.grounding.touch'), duration: 8 },
    { instruction: t('sequencePage.grounding.listen'), duration: 8 },
    { instruction: t('sequencePage.grounding.smell'), duration: 6 },
    { instruction: t('sequencePage.grounding.taste'), duration: 5 },
    { instruction: t('sequencePage.grounding.groundedPresent'), duration: 4 },
  ],
  'body-scan': [
    { instruction: t('sequencePage.bodyScan.feet'), duration: 5 },
    { instruction: t('sequencePage.bodyScan.legs'), duration: 5 },
    { instruction: t('sequencePage.bodyScan.belly'), duration: 5 },
    { instruction: t('sequencePage.bodyScan.shoulders'), duration: 5 },
    { instruction: t('sequencePage.bodyScan.jaw'), duration: 4 },
    { instruction: t('sequencePage.bodyScan.forehead'), duration: 4 },
    { instruction: t('sequencePage.bodyScan.settling'), duration: 5 },
  ],
});

export default function EmergencyCalm() {
  const { t } = useTranslation('emergency');
  usePageMeta(PAGE_META.emergencyCalm);
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const [searchParams] = useSearchParams();
  // Starts straight into breathing — the one reset that works for almost
  // anyone — instead of a "choose what feels right" menu the person has to
  // decide between before any guidance begins. Grounding/body-scan stay
  // reachable via "Try another exercise" once this one finishes, or
  // immediately if the page was opened with an explicit ?start=.
  const [selectedSequence, setSelectedSequence] = useState<SequenceType | null>('breathing');
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);

  // Re-applies when ?start=... is passed (smart-routed from Moments) and
  // differs from the default. Keyed on the param value itself, not just
  // mount: navigating here again with a different ?start= while the page is
  // already mounted (React Router doesn't remount for a same-path query
  // change) must still re-trigger the new sequence.
  const startParam = searchParams.get('start');
  useEffect(() => {
    if (startParam === 'breathing' || startParam === 'grounding' || startParam === 'body-scan') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncs component state to the URL query param (an external system), not render-computable
      setSelectedSequence(startParam);
      setCurrentStep(0);
      setIsPlaying(true);
      setCompleted(false);
    }
  }, [startParam]);

  const SEQUENCES = useMemo(() => getSequences(t), [t]);
  const sequence = selectedSequence ? SEQUENCES[selectedSequence] : null;
  const step = sequence && currentStep < sequence.length ? sequence[currentStep] : null;

  // Handle step progression. Keyed only on the step index: depending on the
  // step/sequence objects re-ran this every tick and reset the countdown,
  // which froze the timer on its first number.
  const stepDuration = step?.duration ?? 0;
  const sequenceLength = sequence?.length ?? 0;
  useEffect(() => {
    if (!isPlaying || !stepDuration) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronizes the countdown with a new setInterval (an external timer system), not render-computable
    setTimeRemaining(stepDuration);
    let remaining = stepDuration;
    const stepTimer = setInterval(() => {
      remaining -= 1;
      setTimeRemaining(Math.max(remaining, 0));
      if (remaining <= 0) {
        clearInterval(stepTimer);
        if (currentStep < sequenceLength - 1) setCurrentStep((prev) => prev + 1);
        else { setIsPlaying(false); setCompleted(true); }
      }
    }, 1000);
    return () => clearInterval(stepTimer);
  }, [isPlaying, currentStep, stepDuration, sequenceLength, selectedSequence]);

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
        <Button
          variant="ghost"
          size="icon"
          onClick={handleExit}
          className="absolute top-4 right-4 h-10 w-10 text-muted-foreground hover:text-foreground"
          aria-label={t('sequencePage.exitCalmingExercise')}
        >
          <X className="h-6 w-6" />
        </Button>

        <div className="max-w-md w-full text-center space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">{t('sequencePage.safeHereTitle')}</h1>
            <p className="text-muted-foreground">{t('sequencePage.chooseWhatFeelsRight')}</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <button
                onClick={() => startSequence('breathing')}
                aria-label={t('sequencePage.startBreathingAria')}
                className="w-full p-6 rounded-xl bg-primary/10 border border-primary/20 hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors text-left"
              >
                <h3 className="font-semibold text-foreground mb-1">{t('sequencePage.breathingResetTitle')}</h3>
                <p className="text-sm text-muted-foreground">{t('sequencePage.breathingResetDesc')}</p>
              </button>
              <ToolHowToCard howTo={{
                summary: t('sequencePage.breathingHowToSummary'),
                steps: t('sequencePage.breathingHowToSteps', { returnObjects: true }) as string[],
              }} />
            </div>

            <div className="space-y-2">
              <button
                onClick={() => startSequence('grounding')}
                aria-label={t('sequencePage.startGroundingAria')}
                className="w-full p-6 rounded-xl bg-secondary/10 border border-secondary/20 hover:bg-secondary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors text-left"
              >
                <h3 className="font-semibold text-foreground mb-1">{t('sequencePage.groundingTitle')}</h3>
                <p className="text-sm text-muted-foreground">{t('sequencePage.groundingDesc')}</p>
              </button>
              <ToolHowToCard howTo={{
                summary: t('sequencePage.groundingHowToSummary'),
                steps: t('sequencePage.groundingHowToSteps', { returnObjects: true }) as string[],
              }} />
            </div>

            <div className="space-y-2">
              <button
                onClick={() => startSequence('body-scan')}
                aria-label={t('sequencePage.startBodyScanAria')}
                className="w-full p-6 rounded-xl bg-accent/50 border border-border hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors text-left"
              >
                <h3 className="font-semibold text-foreground mb-1">{t('sequencePage.bodyScanTitle')}</h3>
                <p className="text-sm text-muted-foreground">{t('sequencePage.bodyScanDesc')}</p>
              </button>
              <ToolHowToCard howTo={{
                summary: t('sequencePage.bodyScanHowToSummary'),
                steps: t('sequencePage.bodyScanHowToSteps', { returnObjects: true }) as string[],
              }} />
            </div>
          </div>

          <button
            onClick={() => navigate('/thera?from=emergency_calm')}
            className="w-full flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md py-1"
          >
            <MessageCircle className="h-4 w-4" />
            {t('sequencePage.wantToTalkInstead')}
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
            <h2 className="text-2xl font-bold text-foreground mb-2">{t('sequencePage.youDidIt')}</h2>
            <p className="text-muted-foreground">
              {t('sequencePage.takeAMoment')}
            </p>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={resetAndChoose}
            >
              {t('sequencePage.tryAnotherExercise')}
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={handleExit}
            >
              {t('sequencePage.feelingBetter')}
            </Button>
            <button
              onClick={() => navigate('/thera?from=emergency_calm')}
              className="w-full flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md py-1"
            >
              <MessageCircle className="h-4 w-4" />
              {t('sequencePage.stillStrugglingTalk')}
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
      <Button
        variant="ghost"
        size="icon"
        onClick={handleExit}
        className="absolute top-4 right-4 h-10 w-10 text-muted-foreground hover:text-foreground z-10"
        aria-label={t('sequencePage.exitCalmingExercise')}
      >
        <X className="h-6 w-6" />
      </Button>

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
