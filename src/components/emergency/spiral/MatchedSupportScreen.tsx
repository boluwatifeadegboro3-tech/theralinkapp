import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { getMatchedSupport } from './content';
import type { SpiralFeeling } from './types';
import { useTranslation } from 'react-i18next';

interface MatchedSupportScreenProps {
  feeling: SpiralFeeling;
  onContinue: () => void;
}

export function MatchedSupportScreen({ feeling, onContinue }: MatchedSupportScreenProps) {
  const { t } = useTranslation('common');
  const content = getMatchedSupport(feeling);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowButton(true);
    }, content.duration * 1000);

    return () => clearTimeout(timer);
  }, [content.duration]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-8 text-center"
    >
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="text-xl sm:text-2xl font-medium text-foreground mb-6"
      >
        {content.title}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="text-lg text-muted-foreground max-w-sm mb-6"
      >
        {content.regulation}
      </motion.p>

      {content.cue && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3, duration: 1 }}
          className="text-primary font-medium mb-8"
        >
          {content.cue}
        </motion.p>
      )}

      {showButton && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
        >
          <Button
            onClick={onContinue}
            size="lg"
            className="min-h-[56px] px-8 text-lg"
          >
            {t('actions.continue')}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
