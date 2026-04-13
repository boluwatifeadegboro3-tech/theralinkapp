import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';

interface StabilizationScreenProps {
  onTalk: () => void;
  onComplete: () => void;
}

export function StabilizationScreen({ onTalk, onComplete }: StabilizationScreenProps) {
  const { t } = useTranslation('emergency');

  const handleTalk = () => {
    haptics.tap();
    onTalk();
  };

  const handleComplete = () => {
    haptics.complete();
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-8 text-center"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-8"
      >
        <Heart className="w-8 h-8 text-primary" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="text-2xl sm:text-3xl font-medium text-foreground mb-4"
      >
        {t('stabilization.title')}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="text-muted-foreground text-lg mb-10 max-w-xs"
      >
        {t('stabilization.message')}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="flex flex-col gap-3 w-full max-w-xs"
      >
        <Button
          onClick={handleTalk}
          size="lg"
          className="min-h-[56px] text-lg"
        >
          {t('stabilization.talkToThera')}
        </Button>
        <Button
          onClick={handleComplete}
          variant="ghost"
          size="lg"
          className="min-h-[56px] text-lg text-muted-foreground"
        >
          {t('stabilization.returnToDashboard')}
        </Button>
      </motion.div>
    </motion.div>
  );
}
