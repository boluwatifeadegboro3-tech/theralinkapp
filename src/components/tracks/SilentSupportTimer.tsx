import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Play, Pause, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SilentSupportTimerProps {
  onComplete: () => void;
  onCancel: () => void;
}

const SUPPORTIVE_MESSAGES = [
  "You're here. That's what matters.",
  "Just breathe. Nothing else right now.",
  "This moment is enough.",
  "You're doing this. Stay present.",
  "Let everything else wait.",
];

export function SilentSupportTimer({ onComplete, onCancel }: SilentSupportTimerProps) {
  const { t } = useTranslation('tracks');
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes
  const [isRunning, setIsRunning] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft, onComplete]);

  // Change message every 24 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % SUPPORTIVE_MESSAGES.length);
    }, 24000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const progress = ((120 - timeLeft) / 120) * 100;

  return (
    <Card className="animate-scale-in bg-card border-primary/20">
      <CardContent className="pt-6 pb-8 text-center space-y-6">
        <div className="relative w-32 h-32 mx-auto">
          {/* Progress ring */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className="text-muted/30"
            />
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 58}`}
              strokeDashoffset={`${2 * Math.PI * 58 * (1 - progress / 100)}`}
              className="text-primary transition-all duration-1000"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-mono font-semibold text-foreground">
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        <p className="text-lg text-muted-foreground italic min-h-[1.75rem] transition-opacity duration-500">
          {SUPPORTIVE_MESSAGES[messageIndex]}
        </p>

        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsRunning(!isRunning)}
            className="h-12 w-12 rounded-full"
          >
            {isRunning ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-12 w-12 rounded-full text-muted-foreground"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <p className="text-xs text-muted-foreground">
          No pressure. Close anytime.
        </p>
      </CardContent>
    </Card>
  );
}
