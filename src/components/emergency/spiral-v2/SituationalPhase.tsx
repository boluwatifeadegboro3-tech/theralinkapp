import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { SITUATIONS, type SituationType } from './types';

interface SituationalPhaseProps {
  onSelect: (situation: SituationType) => void;
}

export function SituationalPhase({ onSelect }: SituationalPhaseProps) {
  const handleSelect = (situation: SituationType) => {
    haptics.tap();
    onSelect(situation);
  };

  return (
    <div className="flex flex-col h-full px-6 py-8">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xl text-foreground font-light mb-2"
      >
        What's happening right now?
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-sm text-muted-foreground mb-6"
      >
        This helps us guide you through the right steps.
      </motion.p>

      <div className="flex flex-col gap-2 overflow-y-auto flex-1">
        {SITUATIONS.map((situation, index) => (
          <motion.div
            key={situation.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.06 }}
          >
            <Button
              variant="outline"
              onClick={() => handleSelect(situation.id)}
              className={`w-full justify-start text-left h-auto py-3 px-4 ${
                situation.id === 'suicidal'
                  ? 'border-destructive/40 hover:bg-destructive/10 hover:border-destructive/60'
                  : ''
              }`}
            >
              <span className="mr-3 text-lg">{situation.emoji}</span>
              <span className="text-sm">{situation.label}</span>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
