import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { SITUATION_PROTOCOLS, type SituationType } from './types';

interface SituationProtocolProps {
  situationType: SituationType;
  onComplete: () => void;
}

export function SituationProtocol({ situationType, onComplete }: SituationProtocolProps) {
  const protocol = SITUATION_PROTOCOLS[situationType];
  const [stageIndex, setStageIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(protocol.stages[0].durationSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const stage = protocol.stages[stageIndex];

  useEffect(() => {
    setTimeLeft(stage.durationSeconds);
    haptics.tap();

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [stageIndex, stage.durationSeconds]);

  const handleNext = () => {
    clearInterval(intervalRef.current);
    if (stageIndex < protocol.stages.length - 1) {
      setStageIndex(s => s + 1);
    } else {
      haptics.complete();
      onComplete();
    }
  };

  const progress = ((stageIndex + 1) / protocol.stages.length) * 100;

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-8">
      {/* Progress bar */}
      <div className="w-full h-1 bg-muted rounded-full mb-6 overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Protocol name */}
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
        {protocol.name} — Stage {stageIndex + 1}/{protocol.stages.length}
      </p>

      {/* Stage content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={stageIndex}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col justify-center"
        >
          <h2 className="text-lg font-medium text-foreground mb-4">{stage.title}</h2>
          <p className="text-base text-foreground/80 font-light leading-relaxed">
            {stage.instruction}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Timer + Next */}
      <div className="flex items-center justify-between mt-6">
        <span className="text-sm text-muted-foreground tabular-nums">
          {timeLeft > 0 ? `${timeLeft}s` : 'Ready'}
        </span>
        <Button
          onClick={handleNext}
          variant={timeLeft === 0 ? 'default' : 'ghost'}
          size="sm"
        >
          {stageIndex < protocol.stages.length - 1 ? 'Next →' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}
