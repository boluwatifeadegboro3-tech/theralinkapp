import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';

interface ExitScreenProps {
  onClose: () => void;
}

/**
 * The finish line of a spiral session.
 *
 * It used to close itself after eight seconds, which could dismiss the screen
 * while someone was still reading it, and its lines were hardcoded English in
 * an app that ships in fifteen languages. The session is now saved as soon as
 * this screen opens, so closing is simply a choice the person makes when they
 * are ready.
 */
export function ExitScreen({ onClose }: ExitScreenProps) {
  const { t } = useTranslation('emergency');

  const handleClose = () => {
    haptics.tap();
    onClose();
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <Heart className="h-12 w-12 text-primary mb-6 fill-primary/20" aria-hidden="true" />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="font-display text-xl font-medium text-foreground mb-3"
      >
        {t('exitScreen.message', 'You just did something brave.')}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="text-sm text-muted-foreground mb-8 max-w-xs"
      >
        {t('exitScreen.subtitle', 'This moment passed. The next one is yours.')}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <Button variant="outline" onClick={handleClose} className="rounded-full">
          {t('exitScreen.close', 'Close')}
        </Button>
      </motion.div>
    </div>
  );
}
