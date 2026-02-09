import { motion } from 'framer-motion';
import { haptics } from '@/utils/haptics';
import { NEXT_ACTIONS } from './types';

interface TimeHorizonPhaseProps {
  onSelect: (action: string) => void;
}

export function TimeHorizonPhase({ onSelect }: TimeHorizonPhaseProps) {
  const handleSelect = (actionId: string) => {
    haptics.tap();
    onSelect(actionId);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-6">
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
    </div>
  );
}
