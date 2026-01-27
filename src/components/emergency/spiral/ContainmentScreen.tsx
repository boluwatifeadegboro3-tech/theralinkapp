import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CONTAINMENT_MESSAGES } from './content';
import { haptics } from '@/utils/haptics';

interface ContainmentScreenProps {
  onContinue: () => void;
}

export function ContainmentScreen({ onContinue }: ContainmentScreenProps) {
  const [message] = useState(() => 
    CONTAINMENT_MESSAGES[Math.floor(Math.random() * CONTAINMENT_MESSAGES.length)]
  );

  useEffect(() => {
    haptics.interrupt();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-8 text-center"
    >
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="text-2xl sm:text-3xl font-medium text-foreground mb-12"
      >
        {message}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
      >
        <Button
          onClick={onContinue}
          size="lg"
          className="min-h-[56px] px-8 text-lg"
        >
          Continue
        </Button>
      </motion.div>
    </motion.div>
  );
}
