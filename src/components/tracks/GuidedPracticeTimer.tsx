import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, X, Volume2, VolumeX, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface GuidedPracticeTimerProps {
  onComplete: () => void;
  onCancel: () => void;
  exerciseText?: string;
  duration?: number; // in seconds, default 120
}

const GUIDANCE_MESSAGES = [
  { time: 0, message: "Find a comfortable position. Let your shoulders drop." },
  { time: 15, message: "Begin to notice your breathing. No need to change it." },
  { time: 30, message: "With each exhale, let go a little more." },
  { time: 45, message: "You're doing great. Just be here." },
  { time: 60, message: "Halfway there. Notice how your body feels now." },
  { time: 75, message: "Let any thoughts pass like clouds." },
  { time: 90, message: "Returning your attention to this moment." },
  { time: 105, message: "Almost there. You stayed with it." },
];

const MILESTONES = [30, 60, 90, 120];

export function GuidedPracticeTimer({ 
  onComplete, 
  onCancel, 
  exerciseText,
  duration = 120 
}: GuidedPracticeTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(GUIDANCE_MESSAGES[0].message);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [showCompletionPrompt, setShowCompletionPrompt] = useState(false);

  const elapsed = duration - timeLeft;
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
    const applicableMessages = GUIDANCE_MESSAGES.filter(m => m.time <= elapsed);
    if (applicableMessages.length > 0) {
      const latestMessage = applicableMessages[applicableMessages.length - 1];
      setCurrentMessage(latestMessage.message);
    }
  }, [elapsed]);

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
            <h3 className="text-xl font-semibold text-foreground">Practice Complete</h3>
            <p className="text-muted-foreground">
              You stayed present for {Math.floor(duration / 60)} minutes. That takes strength.
            </p>
          </div>

          <Button onClick={handleComplete} className="w-full max-w-xs">
            Continue
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-scale-in bg-card border-primary/20">
      <CardContent className="pt-6 pb-8 space-y-6">
        {/* Exercise text if provided */}
        {exerciseText && (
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
              {breathPhase === 'inhale' ? 'Breathe in...' : 
               breathPhase === 'hold' ? 'Hold...' : 
               'Breathe out...'}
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
            className="text-center text-lg text-muted-foreground italic min-h-[3.5rem] px-4"
          >
            {currentMessage}
          </motion.p>
        </AnimatePresence>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="h-10 w-10 rounded-full"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </Button>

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
          No pressure. Close anytime.
        </p>
      </CardContent>
    </Card>
  );
}
