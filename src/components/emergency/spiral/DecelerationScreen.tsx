import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface DecelerationScreenProps {
  onContinue: () => void;
}

const DELAY_SECONDS = 12;

export function DecelerationScreen({ onContinue }: DecelerationScreenProps) {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowButton(true);
    }, DELAY_SECONDS * 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-8 text-center"
    >
      {/* Gentle pulsing circle */}
      <div className="relative w-32 h-32 mb-10">
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/5"
          animate={{
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute inset-4 rounded-full bg-primary/10"
          animate={{
            opacity: [0.4, 0.7, 0.4],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.5,
          }}
        />
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1.5 }}
        className="text-muted-foreground text-lg mb-12"
      >
        You don't need to fix anything right now.
      </motion.p>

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
            Continue
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
