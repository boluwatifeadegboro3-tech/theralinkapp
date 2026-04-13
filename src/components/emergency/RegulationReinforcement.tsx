import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';

interface RegulationReinforcementProps {
  aiEncouragement?: string;
  suggestedTechnique?: string | null;
  onComplete: () => void;
  onStartExercise: (technique: string) => void;
}

const NORMALIZATION_MESSAGES = [
  "This is a stress response, not a failure.",
  "Your nervous system was protecting you. It will settle.",
  "Spiraling doesn't mean you're broken. It means you're human.",
  "This moment will pass. You're already doing the work.",
  "What you felt was real. And now, you've regulated.",
];

const DEFAULT_ENCOURAGEMENT = [
  "You interrupted the spiral. That's not nothing—that's everything.",
  "You've done the hard part. Take your time.",
  "Every breath you took was a victory. Remember that.",
  "You showed up for yourself when it mattered most.",
];

export function RegulationReinforcement({
  aiEncouragement,
  suggestedTechnique,
  onComplete,
  onStartExercise,
}: RegulationReinforcementProps) {
  const [normalizationMessage] = useState(() =>
    NORMALIZATION_MESSAGES[Math.floor(Math.random() * NORMALIZATION_MESSAGES.length)]
  );
  
  const [defaultEncouragement] = useState(() =>
    DEFAULT_ENCOURAGEMENT[Math.floor(Math.random() * DEFAULT_ENCOURAGEMENT.length)]
  );

  useEffect(() => {
    haptics.complete();
  }, []);

  const handleComplete = () => {
    haptics.tap();
    onComplete();
  };

  const handleStartExercise = () => {
    haptics.tap();
    onStartExercise(suggestedTechnique || 'breathing');
  };

  const { t } = useTranslation('emergency');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-6"
    >
      {/* Success indicator */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
        className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6"
      >
        <Heart className="w-8 h-8 text-primary" />
      </motion.div>

      {/* Normalization message */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-xl font-medium text-foreground text-center mb-4"
      >
        {normalizationMessage}
      </motion.p>

      {/* AI or default encouragement */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex items-start gap-2 mb-8 max-w-sm"
      >
        <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-1" />
        <p className="text-muted-foreground text-center">
          {aiEncouragement || defaultEncouragement}
        </p>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="flex flex-col gap-3 w-full max-w-sm"
      >
        <Button
          onClick={handleComplete}
          className="w-full min-h-[56px]"
          size="lg"
        >
          I'm Feeling Better
        </Button>
        
        <Button
          variant="outline"
          onClick={handleStartExercise}
          className="w-full min-h-[56px]"
          size="lg"
        >
          Start Guided Exercise
        </Button>
      </motion.div>

      {/* Gentle reminder */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-xs text-muted-foreground text-center mt-8 max-w-xs"
      >
        It's okay to come back here anytime you need.
      </motion.p>
    </motion.div>
  );
}
