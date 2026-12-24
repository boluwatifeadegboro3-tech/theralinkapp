import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

const MOTIVATIONAL_MESSAGES = [
  "You just did something brave.",
  "Coming back from a spiral takes real strength.",
  "You chose yourself today. That matters.",
  "You showed up for yourself. that's not nothing.",
  "The hardest part is behind you now.",
];

interface ExitScreenProps {
  onClose: () => void;
}

export function ExitScreen({ onClose }: ExitScreenProps) {
  const say = useSay();
  const { t } = useTranslation('emergency');
  const [message] = useState(
    () => MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)]
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    haptics.complete();
    timerRef.current = setTimeout(onClose, 8000);
    return () => clearTimeout(timerRef.current);
  }, [onClose]);

  const handleClose = () => {
    clearTimeout(timerRef.current);
    haptics.tap();
    onClose();
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <Heart className="h-12 w-12 text-primary mb-6 fill-primary/20" />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-xl text-foreground font-light mb-3"
      >
        {message}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-sm text-muted-foreground mb-8"
      >
        {say('This moment passed. The next one is yours.')}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        <Button variant="ghost" onClick={handleClose} className="text-muted-foreground">
          {say('Close')}
        </Button>
      </motion.div>
    </div>
  );
}
