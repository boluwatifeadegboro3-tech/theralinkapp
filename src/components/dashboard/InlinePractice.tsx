import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, CheckCircle2, Clock, ArrowRight, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';

interface PracticeStep {
  instruction: string;
  duration: number;
}

interface InlinePracticeProps {
  title: string;
  description: string;
  steps: PracticeStep[];
  trackId?: string;
  moduleId?: string;
  onComplete?: () => void;
}

export function InlinePractice({ title, description, steps, trackId, moduleId, onComplete }: InlinePracticeProps) {
  const [isActive, setIsActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const totalDuration = steps.reduce((acc, step) => acc + step.duration, 0);
  const currentStep = steps[currentStepIndex];

  useEffect(() => {
    if (!isActive || !currentStep) return;

    if (timeRemaining <= 0) {
      // Move to next step
      if (currentStepIndex < steps.length - 1) {
        setCurrentStepIndex(currentStepIndex + 1);
        setTimeRemaining(steps[currentStepIndex + 1].duration);
      } else {
        // Practice complete
        setIsActive(false);
        setIsComplete(true);
        onComplete?.();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, timeRemaining, currentStepIndex, steps, onComplete]);

  const handleStart = () => {
    setIsActive(true);
    setCurrentStepIndex(0);
    setTimeRemaining(steps[0].duration);
    setIsComplete(false);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setCurrentStepIndex(0);
    setTimeRemaining(0);
    setIsComplete(false);
  };

  if (isComplete) {
    return (
      <Card className="border-success/30 bg-success/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">Practice Complete!</h3>
              <p className="text-sm text-muted-foreground">Great job taking time for yourself.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Again
            </Button>
            {trackId && moduleId && (
              <Link to={`/tracks?trackId=${trackId}&moduleId=${moduleId}`} className="flex-1">
                <Button variant="ghost" size="sm" className="w-full">
                  Go Deeper
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isActive) {
    return (
      <Card className="border-primary/30 bg-primary/5 overflow-hidden">
        <CardContent className="p-4">
          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-muted-foreground">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span className="text-xs text-primary font-medium">{timeRemaining}s</span>
            </div>
            <div className="h-1 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: '100%' }}
                animate={{ width: `${(timeRemaining / currentStep.duration) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Current instruction */}
          <motion.p
            key={currentStepIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-lg font-medium text-foreground text-center py-4"
          >
            {currentStep.instruction}
          </motion.p>

          {/* Controls */}
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePause}>
              <Pause className="h-4 w-4 mr-1" />
              Pause
            </Button>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              Stop
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border hover:border-primary/30 transition-colors">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground mb-3">{description}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {Math.round(totalDuration / 60)} min • {steps.length} steps
          </span>
          <Button variant="hero" size="sm" onClick={handleStart}>
            <Play className="h-4 w-4 mr-1" />
            Start
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
