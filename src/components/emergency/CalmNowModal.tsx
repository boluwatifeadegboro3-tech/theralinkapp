import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wind, Brain, Heart, Sparkles, Loader2, Send, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { useFeatureUsage } from '@/hooks/useFeatureUsage';
import { useSubscription } from '@/hooks/useSubscription';
import { FeatureLimitOverlay } from '@/components/subscription/FeatureLimitOverlay';

interface CalmingStep {
  step: number;
  title: string;
  instruction: string;
  duration?: string;
}

interface AIResponse {
  insight: string;
  steps: CalmingStep[];
  technique?: string;
  encouragement: string;
}

interface CalmNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TECHNIQUE_ROUTES: Record<string, string> = {
  'breathing': 'breathing',
  'grounding': 'grounding',
  'body-scan': 'body-scan',
  'box-breathing': 'breathing',
  'bilateral': 'body-scan',
};

const QUICK_EMOTIONS = [
  { label: 'Panicking', problem: "I'm having a panic attack and can't calm down" },
  { label: 'Overwhelmed', problem: "I feel completely overwhelmed and can't think straight" },
  { label: 'Anxious', problem: "I'm feeling very anxious and my thoughts are racing" },
  { label: 'Sad', problem: "I'm feeling really down and have no motivation" },
  { label: 'Angry', problem: "I'm really frustrated and angry right now" },
  { label: "Can't focus", problem: "I can't concentrate and my mind keeps wandering" },
];

export function CalmNowModal({ open, onOpenChange }: CalmNowModalProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { isPremium } = useSubscription();
  const { checkCanUse, incrementUsage, getRemaining } = useFeatureUsage();
  
  const [step, setStep] = useState<'input' | 'loading' | 'result' | 'limit'>('input');
  const [userProblem, setUserProblem] = useState('');
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [usageIncremented, setUsageIncremented] = useState(false);

  useEffect(() => {
    if (open) {
      // Check usage limit on open
      const canUse = checkCanUse('calm_now');
      if (!canUse) {
        setStep('limit');
      } else {
        setStep('input');
      }
      setUserProblem('');
      setAiResponse(null);
      setError(null);
      setSelectedEmotion(null);
      setUsageIncremented(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [open, checkCanUse]);

  const handleSubmit = async (problemText?: string) => {
    const problem = problemText || userProblem;
    if (!problem.trim() || !user) return;
    
    setStep('loading');
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('recommend-regulation', {
        body: { problem: problem.trim() }
      });
      
      if (fnError) throw fnError;
      
      if (data && data.steps) {
        setAiResponse(data);
        setStep('result');
        
        // Increment usage after successful response (only once per session)
        if (!usageIncremented && !isPremium) {
          await incrementUsage('calm_now');
          setUsageIncremented(true);
        }
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err: any) {
      console.error('Failed to get recommendation:', err);
      setError('Unable to process your request. Please try again.');
      setStep('input');
    }
  };

  const handleQuickEmotion = (emotion: typeof QUICK_EMOTIONS[0]) => {
    setSelectedEmotion(emotion.label);
    setUserProblem(emotion.problem);
    handleSubmit(emotion.problem);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleStartExercise = () => {
    if (aiResponse?.technique) {
      const route = TECHNIQUE_ROUTES[aiResponse.technique] || 'breathing';
      onOpenChange(false);
      navigate(`/emergency-calm?start=${route}`);
    } else {
      onOpenChange(false);
      navigate('/emergency-calm');
    }
  };

  const handleBack = () => {
    setStep('input');
    setAiResponse(null);
    setSelectedEmotion(null);
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  const remaining = getRemaining('calm_now');

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md w-[calc(100%-2rem)] sm:w-full p-0 gap-0 overflow-hidden max-h-[85vh] flex flex-col">
        <DialogHeader className="p-4 pb-0 shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold flex items-center gap-2">
              {step === 'result' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleBack}
                  className="h-8 w-8 mr-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )}
              <Sparkles className="h-5 w-5 text-primary" />
              {step === 'limit' ? 'Daily Limit Reached' : step === 'input' ? 'How are you feeling?' : 'Your Personalized Guide'}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-4 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">
            {step === 'limit' && (
              <motion.div
                key="limit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <FeatureLimitOverlay feature="calm_now" onDismiss={handleClose} />
              </motion.div>
            )}

            {step === 'input' && (
              <motion.div
                key="input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Remaining uses indicator for free users */}
                {!isPremium && remaining !== 'unlimited' && (
                  <div className="text-xs text-muted-foreground text-center bg-muted/50 py-1.5 px-3 rounded-full">
                    {remaining} use{remaining !== 1 ? 's' : ''} remaining today
                  </div>
                )}

                {/* Quick emotion buttons */}
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Tap how you're feeling, or describe it below:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_EMOTIONS.map((emotion) => (
                      <Button
                        key={emotion.label}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickEmotion(emotion)}
                        className={cn(
                          "rounded-full text-xs",
                          selectedEmotion === emotion.label && "bg-primary/10 border-primary"
                        )}
                      >
                        {emotion.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-background px-2 text-xs text-muted-foreground">
                      or describe it
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Textarea
                    ref={textareaRef}
                    value={userProblem}
                    onChange={(e) => setUserProblem(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g., I can't stop worrying about tomorrow..."
                    className="min-h-[80px] resize-none"
                    maxLength={500}
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {userProblem.length}/500
                    </span>
                    {error && (
                      <span className="text-xs text-destructive">{error}</span>
                    )}
                  </div>
                </div>

                <Button
                  variant="hero"
                  onClick={() => handleSubmit()}
                  disabled={!userProblem.trim()}
                  className="w-full"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Get Personalized Help
                </Button>
              </motion.div>
            )}

            {step === 'loading' && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center justify-center"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                  <Loader2 className="relative h-10 w-10 animate-spin text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  Finding the right technique for you...
                </p>
              </motion.div>
            )}

            {step === 'result' && aiResponse && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* AI Insight */}
                <div className="p-3 bg-accent/50 rounded-lg border border-accent">
                  <p className="text-sm text-accent-foreground flex items-start gap-2">
                    <Brain className="h-4 w-4 shrink-0 mt-0.5" />
                    {aiResponse.insight}
                  </p>
                </div>

                {/* Steps */}
                <div className="space-y-3">
                  {aiResponse.steps.map((s, index) => (
                    <motion.div
                      key={s.step}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-3 bg-primary/5 rounded-lg border border-primary/10"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">{s.step}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm mb-1">{s.title}</h4>
                          <p className="text-sm text-muted-foreground">{s.instruction}</p>
                          {s.duration && (
                            <span className="text-xs text-primary mt-1 inline-block">
                              {s.duration}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Encouragement */}
                <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-sm text-foreground flex items-start gap-2">
                    <Heart className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                    {aiResponse.encouragement}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    className="flex-shrink-0"
                  >
                    Try Different
                  </Button>
                  {aiResponse.technique && (
                    <Button
                      variant="hero"
                      onClick={handleStartExercise}
                      className="flex-1"
                    >
                      <Wind className="h-4 w-4 mr-2" />
                      Start Guided Exercise
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
