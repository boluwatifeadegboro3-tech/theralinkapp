import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Play, Pause, RotateCcw, CheckCircle, Star, Volume2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import type { Skill } from '@/hooks/useSkillPractice';

interface SkillPracticeModalProps {
  skill: Skill | null;
  isOpen: boolean;
  onClose: () => void;
  onComplete: (data: {
    skillId: string;
    durationSeconds: number;
    notes?: string;
    confidenceRating?: number;
  }) => void;
}

type Step = 'intro' | 'practice' | 'reflect';

export function SkillPracticeModal({ 
  skill, 
  isOpen, 
  onClose, 
  onComplete 
}: SkillPracticeModalProps) {
  const { t } = useTranslation('skills');
  const [step, setStep] = useState<Step>('intro');
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [notes, setNotes] = useState('');
  const [confidence, setConfidence] = useState(0);
  
  const { play, stop, isPlaying: isAudioPlaying, isLoading: isAudioLoading } = useElevenLabsAudio({ voiceId: 'laura' });

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStep('intro');
      setIsTimerRunning(false);
      setElapsedSeconds(0);
      setNotes('');
      setConfidence(0);
    } else {
      stop(); // Stop audio when modal closes
    }
  }, [isOpen, stop]);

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

  const handleReadInstructions = () => {
    if (!skill) return;
    
    if (isAudioPlaying) {
      stop();
      return;
    }
    
    const instructionSteps = skill.instructions.split(/\\n|\n/).filter(Boolean);
    const textToRead = `${skill.name}. ${skill.description}. Instructions: ${instructionSteps.join('. ')}`;
    play(textToRead);
  };

  // Early return AFTER all hooks have been called
  if (!skill) {
    return null;
  }

  const instructionSteps = skill.instructions.split(/\\n|\n/).filter(Boolean);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {skill.name}
            <span className="text-xs text-muted-foreground font-normal">
              ~{skill.duration_minutes} min
            </span>
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <p className="text-sm text-muted-foreground">
                {skill.description}
              </p>

              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">{t('practice.instructions')}</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleReadInstructions}
                    disabled={isAudioLoading}
                    className="h-8 px-2 text-muted-foreground hover:text-primary"
                  >
                    {isAudioLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isAudioPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {instructionSteps.map((instruction, index) => (
                  <p key={index} className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground mr-1">{index + 1}.</span>
                    {instruction.replace(/^\d+\.\s*/, '')}
                  </p>
                ))}
              </div>

              <p className="text-xs text-muted-foreground italic">
                {t('practice.introHint')}
              </p>

              <Button 
                onClick={handleStartPractice} 
                className="w-full"
                size="lg"
              >
                <Play className="w-4 h-4 mr-2" />
                {t('practice.beginPractice')}
              </Button>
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
              <div className="bg-muted/50 rounded-lg p-4 max-h-40 overflow-y-auto">
                <h4 className="text-xs font-medium mb-2 text-muted-foreground">{t('practice.quickReference')}</h4>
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
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                <h3 className="font-medium">{t('practice.niceWork')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('practice.practicedFor', { time: formatTime(elapsedSeconds) })}
                </p>
              </div>

              {/* Confidence rating */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t('practice.confidenceQuestion')}
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setConfidence(rating)}
                      className={cn(
                        "flex-1 p-2 rounded-lg border transition-colors",
                        confidence >= rating
                          ? "bg-yellow-500/20 border-yellow-500 text-yellow-600"
                          : "border-border hover:bg-muted/50"
                      )}
                    >
                      <Star className={cn(
                        "w-5 h-5 mx-auto",
                        confidence >= rating && "fill-current"
                      )} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium mb-2 block">
                  {t('practice.reflectionsQuestion')}
                </label>
                <Textarea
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
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}