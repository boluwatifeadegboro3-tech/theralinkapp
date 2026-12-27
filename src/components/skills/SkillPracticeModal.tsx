import { useReading } from '@/hooks/useReading';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Play, Pause, RotateCcw, CheckCircle, Star, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { Skill } from '@/hooks/useSkillPractice';
import { GuidedSteps } from './GuidedSteps';
import { useSay } from '@/i18n/plain';
import { PRACTICE_GUIDES } from '@/config/practiceGuides';
import { PracticeGuideIntro } from './PracticeGuideIntro';

interface SkillPracticeModalProps {
  skill: Skill | null;
  isOpen: boolean;
  onClose: () => void;
  /** A calm photo for the top of the practice. */
  image?: string;
  /** Saves a practice for later today; true once we have a time to ask about it. */
  onPlan?: (skill: Skill) => Promise<boolean>;
  onComplete: (data: {
    skillId: string;
    durationSeconds: number;
    notes?: string;
    confidenceRating?: number;
  }) => void;
}

type Step = 'intro' | 'guide' | 'practice' | 'reflect';

export function SkillPracticeModal({ 
  skill, 
  isOpen, 
  onClose, 
  onComplete,
  image,
  onPlan,
}: SkillPracticeModalProps) {
  const { read } = useReading();
  const say = useSay();
  const { t } = useTranslation('skills');
  const [step, setStep] = useState<Step>('intro');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [notes, setNotes] = useState('');
  const [confidence, setConfidence] = useState(0);
  

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local practice state when the modal opens/closes (external open/close signal), not render-computable
      setStep('intro');
      setIsTimerRunning(false);
      setElapsedSeconds(0);
      setNotes('');
      setConfidence(0);
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isOpen]);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartPractice = () => {
    setStep('practice');
    setIsTimerRunning(true);
  };

  const handlePausePractice = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleFinishPractice = () => {
    setIsTimerRunning(false);
    setStep('reflect');
  };

  const handleHearInstructionsAgain = () => {
    setIsTimerRunning(false);
    setStep('intro');
  };

  const handlePracticeAgain = () => {
    setElapsedSeconds(0);
    setNotes('');
    setConfidence(0);
    setStep('practice');
    setIsTimerRunning(true);
  };

  const handleComplete = () => {
    if (!skill) return;
    
    onComplete({
      skillId: skill.id,
      durationSeconds: elapsedSeconds,
      notes: notes || undefined,
      confidenceRating: confidence || undefined
    });
    onClose();
  };

  // Early return AFTER all hooks have been called
  if (!skill) {
    return null;
  }

  const guide = PRACTICE_GUIDES[skill.name];
  const instructionSteps = (guide?.steps ?? skill.instructions.split(/\\n|\n/).filter(Boolean)).map((line) => read(line));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent tabIndex={-1} style={{ outline: 'none' }} onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }} className="block max-h-[92dvh] max-w-md overflow-y-auto rounded-[28px] bg-background p-0 [&>button:last-child]:z-10 [&>button:last-child]:rounded-full [&>button:last-child]:bg-card [&>button:last-child]:p-2 [&>button:last-child]:opacity-100 [&>button:last-child]:shadow-sm">
        {image && step === 'intro' && (
          <div className="h-36 w-full overflow-hidden rounded-t-[28px]" aria-hidden="true">
            <img src={image} alt="" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="p-5 sm:p-6">
        <DialogHeader className="pr-8 text-left">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-sage">{t('practice.kicker', { count: skill.duration_minutes, defaultValue: 'Daily practice · about {{count}} min' })}</p>
          <DialogTitle className="break-words font-display text-[24px] font-medium leading-tight">
            {read(skill.name)}
          </DialogTitle>
          <DialogDescription className="sr-only">{read(skill.description)}</DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-3 space-y-5"
            >
              {skill.description && <p className="text-[15px] leading-relaxed text-foreground/85">{read(skill.description)}</p>}
              {guide ? <PracticeGuideIntro guide={guide} onStart={() => setStep('guide')} onPlan={onPlan && (() => onPlan(skill))} onDone={() => setStep('reflect')} /> : <>
              <ol className="rounded-[20px] border border-card-border bg-card px-4 py-1">
                {instructionSteps.map((s, i) => (
                  <li key={i} className="flex gap-3 border-t border-border/50 py-3 text-[14.5px] leading-relaxed first:border-t-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[12px] font-bold text-forest" aria-hidden="true">{i + 1}</span>
                    <span>{s.replace(/^\d+\.\s*/, '')}</span>
                  </li>
                ))}
              </ol>
              <Button onClick={() => setStep('guide')} className="h-12 w-full rounded-full bg-forest text-[15px] font-semibold text-forest-foreground hover:bg-forest/90">
                {t('practice.startGuided', 'Start, one step at a time')}
              </Button>
              </>}
            </motion.div>
          )}

          {step === 'guide' && (
            <motion.div
              key="guide"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-3 space-y-5"
            >
              <GuidedSteps
                steps={instructionSteps.map((s) => s.replace(/^\d+\.\s*/, ''))}
                category={skill.category}
                onFinish={handleStartPractice}
                finishLabel={t('practice.beginPractice')}
              />
            </motion.div>
          )}

          {step === 'practice' && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Timer */}
              <div className="text-center py-8">
                <div className="text-5xl font-mono font-bold mb-4">
                  {formatTime(elapsedSeconds)}
                </div>
                <div className="flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={isTimerRunning ? t('guidedSteps.pauseGuide') : t('guidedSteps.resumeGuide')}
                    onClick={handlePausePractice}
                  >
                    {isTimerRunning ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={t('guidedSteps.replayStep')}
                    onClick={() => setElapsedSeconds(0)}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 italic">
                  {t('practice.timerHint')}
                </p>
              </div>

              {/* Instructions reference */}
              <div className="bg-muted/50 rounded-lg p-4 max-h-40 overflow-y-auto space-y-2">
                <h3 className="text-xs font-medium mb-2 text-muted-foreground">{t('practice.quickReference')}</h3>
                {instructionSteps.map((instruction, index) => (
                  <p key={index} className="text-xs text-muted-foreground">
                    {instruction}
                  </p>
                ))}
              </div>

              <Button
                onClick={handleFinishPractice}
                className="w-full"
                variant="outline"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {t('practice.donePracticing')}
              </Button>

              <Button
                onClick={handleHearInstructionsAgain}
                className="w-full"
                variant="ghost"
                size="sm"
              >
                <Volume2 className="w-3.5 h-3.5 mr-2" />
                {t('practice.hearAgain')}
              </Button>
            </motion.div>
          )}

          {step === 'reflect' && (
            <motion.div
              key="reflect"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="text-center py-4">
                <CheckCircle className="w-12 h-12 text-primary mx-auto mb-2" />
                <h3 className="font-medium">{t('practice.niceWork')}</h3>
                {elapsedSeconds > 0 && <p className="text-sm text-muted-foreground">
                  {t('practice.practicedFor', { time: formatTime(elapsedSeconds) })}
                </p>}
              </div>

              {/* Confidence rating */}
              <div>
                <p id="practice-confidence" className="text-sm font-medium mb-2 block">
                  {t('practice.confidenceQuestion')}
                </p>
                <div className="flex gap-1" role="group" aria-labelledby="practice-confidence">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <Button
                      key={rating}
                      variant="outline"
                      aria-label={`${rating} / 5`}
                      aria-pressed={confidence === rating}
                      onClick={() => setConfidence(rating)}
                      className={cn(
                        "flex-1 p-2 rounded-lg border transition-colors",
                        confidence >= rating
                          ? "bg-primary/10 border-primary text-primary"
                          : "border-border hover:bg-muted/50"
                      )}
                    >
                      <Star className={cn(
                        "w-5 h-5 mx-auto",
                        confidence >= rating && "fill-current"
                      )} />
                    </Button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="practice-notes" className="text-sm font-medium mb-2 block">
                  {t('practice.reflectionsQuestion')}
                </label>
                <Textarea
                  id="practice-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('practice.reflectionsPlaceholder')}
                  className="resize-none"
                  rows={3}
                />
              </div>

              <Button
                onClick={handleComplete}
                className="w-full"
                size="lg"
              >
                {t('practice.logPractice')}
              </Button>

              <Button
                onClick={handlePracticeAgain}
                className="w-full"
                variant="outline"
                size="sm"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-2" />
                {t('practice.doItAgain')}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}