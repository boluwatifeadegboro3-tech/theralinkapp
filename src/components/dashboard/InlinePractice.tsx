import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, CheckCircle2, ArrowRight, Pause, RotateCcw, Brain, ChevronDown, ChevronUp, Trophy } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';
import { useTranslation } from 'react-i18next';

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
  whyItWorks?: string;
  scienceNote?: string;
}

// Science-backed explanations for common practice types
const SCIENCE_NOTES: Record<string, { why: string; science: string }> = {
  breath: {
    why: "Controlled breathing activates your body's natural relaxation response, reducing stress hormones.",
    science: "Deep breathing stimulates the vagus nerve, shifting your nervous system from 'fight-or-flight' to 'rest-and-digest'.",
  },
  ground: {
    why: "Grounding techniques interrupt anxious thought patterns by engaging your senses in the present moment.",
    science: "Sensory engagement activates the prefrontal cortex, reducing amygdala activity associated with anxiety.",
  },
  body: {
    why: "Body awareness helps release physical tension you may not realize you're holding.",
    science: "Progressive muscle awareness increases interoception—your ability to notice internal body signals.",
  },
  mindful: {
    why: "Mindfulness strengthens your ability to observe thoughts without being controlled by them.",
    science: "Regular practice increases gray matter in brain regions associated with emotional regulation.",
  },
  default: {
    why: "This practice helps regulate your nervous system and build emotional resilience.",
    science: "Therapeutic techniques like this have been shown to reduce cortisol levels and improve wellbeing.",
  },
};

function getScienceNote(description: string): { why: string; science: string } {
  const lower = description.toLowerCase();
  if (lower.includes('breath') || lower.includes('inhale') || lower.includes('exhale')) {
    return SCIENCE_NOTES.breath;
  }
  if (lower.includes('ground') || lower.includes('sense') || lower.includes('notice')) {
    return SCIENCE_NOTES.ground;
  }
  if (lower.includes('body') || lower.includes('tension') || lower.includes('relax')) {
    return SCIENCE_NOTES.body;
  }
  if (lower.includes('mindful') || lower.includes('thought') || lower.includes('observe')) {
    return SCIENCE_NOTES.mindful;
  }
  return SCIENCE_NOTES.default;
}

// Celebration messages
const CELEBRATION_MESSAGES = [
  "You did it! 🎉",
  "Amazing work! ✨",
  "Well done! 🌟",
  "Great job! 💪",
  "You showed up for yourself! 💜",
];

export function InlinePractice({ 
  title, 
  description, 
  steps, 
  trackId, 
  moduleId, 
  onComplete,
  whyItWorks,
  scienceNote 
}: InlinePracticeProps) {
  const [isActive, setIsActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState('');

  const totalDuration = steps.reduce((acc, step) => acc + step.duration, 0);
  const currentStep = steps[currentStepIndex];
  
  // Get science-backed content
  const scienceContent = getScienceNote(description);
  const displayWhy = whyItWorks || scienceContent.why;
  const displayScience = scienceNote || scienceContent.science;

  // Trigger confetti celebration
  const triggerCelebration = useCallback(() => {
    const randomMessage = CELEBRATION_MESSAGES[Math.floor(Math.random() * CELEBRATION_MESSAGES.length)];
    setCelebrationMessage(randomMessage);

    // Fire confetti
    const count = 200;
    const defaults = {
      origin: { y: 0.7 },
      zIndex: 9999,
    };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  }, []);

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
        triggerCelebration();
        onComplete?.();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

  const { t } = useTranslation('dashboard');

    return () => clearInterval(timer);
  }, [isActive, timeRemaining, currentStepIndex, steps, onComplete, triggerCelebration]);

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
      <Card className="border-success/30 bg-gradient-to-br from-success/10 to-success/5 overflow-hidden">
        <CardContent className="p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.5 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                <Trophy className="h-6 w-6 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{celebrationMessage || 'Practice Complete!'}</h3>
                <p className="text-sm text-muted-foreground">Great job taking time for yourself today.</p>
              </div>
            </div>
            
            {/* Reflection prompt */}
            <div className="p-3 bg-background/50 rounded-lg mb-4 border border-border">
              <p className="text-sm text-foreground flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>Notice how your body feels now compared to before. This awareness builds over time.</span>
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleReset} className="flex-1">
                <RotateCcw className="h-4 w-4 mr-1" />
                Practice Again
              </Button>
              {trackId && moduleId && (
                <Button variant="soft" size="sm" className="flex-1" asChild>
                  <Link to={`/tracks?trackId=${trackId}&moduleId=${moduleId}`}>
                    Go Deeper
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  if (isActive) {
    const progress = ((currentStepIndex + (1 - timeRemaining / currentStep.duration)) / steps.length) * 100;
    
    return (
      <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden">
        <CardContent className="p-4">
          {/* Overall progress */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-foreground">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span className="text-sm text-primary font-semibold">{timeRemaining}s</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Current instruction - larger, centered */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="py-6 px-4 text-center"
            >
              <p className="text-xl font-medium text-foreground leading-relaxed">
                {currentStep.instruction}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Breathing animation for breath-related steps */}
          {currentStep.instruction.toLowerCase().includes('breath') && (
            <div className="flex justify-center mb-4">
              <motion.div
                className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary"
                animate={{
                  scale: currentStep.instruction.toLowerCase().includes('inhale') 
                    ? [1, 1.3] 
                    : currentStep.instruction.toLowerCase().includes('exhale')
                      ? [1.3, 1]
                      : [1, 1.15, 1],
                }}
                transition={{ duration: currentStep.duration, ease: "easeInOut" }}
              />
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center gap-3">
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
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent hover:border-primary/40 transition-all">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-foreground leading-relaxed">{description}</p>
        
        {/* Expandable "Why this works" section */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
        >
          <span className="flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5" />
            Why this works
          </span>
          {showDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
        
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-2 pb-2">
                <p className="text-sm text-foreground">{displayWhy}</p>
                <p className="text-xs text-muted-foreground italic flex items-start gap-1.5">
                  <span className="text-primary shrink-0">📊</span>
                  {displayScience}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-muted-foreground">
            {Math.ceil(totalDuration / 60)} min • {steps.length} steps
          </span>
          <Button variant="hero" size="sm" onClick={handleStart}>
            <Play className="h-4 w-4 mr-1" />
            Start Practice
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
