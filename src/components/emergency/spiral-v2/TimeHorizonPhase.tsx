import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { haptics } from '@/utils/haptics';
import { NEXT_ACTIONS } from './types';
import { useTranslation } from 'react-i18next';

const ACTION_AFFIRMATIONS: Record<string, string> = {
  walk: "Fresh air is a great reset. Even 2 minutes can shift your perspective.",
  water: "Hydrating is a small act of caring for yourself. You deserve that.",
  pause: "Giving yourself permission to pause takes real strength.",
  message: "Reaching out to someone is one of the bravest things you can do.",
};

interface TimeHorizonPhaseProps {
  onSelect: (action: string) => void;
}

export function TimeHorizonPhase({ onSelect }: TimeHorizonPhaseProps) {
  const { t } = useTranslation('emergency');
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (actionId: string) => {
    haptics.tap();
    setSelected(actionId);
    setTimeout(() => onSelect(actionId), 3000);
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 pb-8">
      <AnimatePresence mode="wait">
        {!selected ? (
          <motion.div
            key="options"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center w-full"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-2xl text-foreground font-light mb-2"
            >
              The next 10 minutes.
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-sm text-muted-foreground mb-10"
            >
              What is one thing you can do right now?
            </motion.p>

            <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
              {NEXT_ACTIONS.map((action, i) => (
                <motion.button
                  key={action.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  onClick={() => handleSelect(action.id)}
                  className="flex flex-col items-center gap-2 p-5 rounded-xl border border-border bg-card hover:bg-accent/50 hover:border-primary/30 transition-all active:scale-[0.97]"
                >
                  <span className="text-2xl">{action.emoji}</span>
                  <span className="text-sm font-medium text-foreground">{action.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="affirmation"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center gap-4 px-4"
          >
            <span className="text-4xl">
              {NEXT_ACTIONS.find(a => a.id === selected)?.emoji}
            </span>
            <p className="text-lg text-foreground font-light leading-relaxed max-w-xs">
              {ACTION_AFFIRMATIONS[selected] || "That's a great choice. You've got this."}
            </p>
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 3, ease: 'linear' }}
              className="h-0.5 bg-primary/30 rounded-full mt-4 self-start"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
