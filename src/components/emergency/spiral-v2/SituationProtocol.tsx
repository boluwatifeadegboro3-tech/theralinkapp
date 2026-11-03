import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { PROTOCOL_STAGE_DURATIONS, type SituationType, type ProtocolStage } from './types';

interface SituationProtocolProps {
  situationType: SituationType;
  onComplete: () => void;
}

export function SituationProtocol({ situationType, onComplete }: SituationProtocolProps) {
  const { t } = useTranslation('emergency');
  const durations = PROTOCOL_STAGE_DURATIONS[situationType];
  const translatedStages = t(`situationProtocols.${situationType}.stages`, { returnObjects: true }) as unknown as { title: string; instruction: string }[];
  const protocol = {
    name: t(`situationProtocols.${situationType}.name`),
    stages: translatedStages.map((s, i) => ({ ...s, durationSeconds: durations[i] })) as ProtocolStage[],
  };
  const [stageIndex, setStageIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(protocol.stages[0].durationSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const stage = protocol.stages[stageIndex];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the countdown and firing haptics when the active stage changes; paired with the interval set up below, not derivable during render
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
    <div className="flex flex-col px-6 py-8">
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
        {t('situationProtocol.stageProgress', '{{name}}. Stage {{current}}/{{total}}', { name: protocol.name, current: stageIndex + 1, total: protocol.stages.length })}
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
          {timeLeft > 0 ? `${timeLeft}s` : t('situationProtocol.ready', 'Ready')}
        </span>
        <Button
          onClick={handleNext}
          variant={timeLeft === 0 ? 'default' : 'ghost'}
          size="sm"
        >
          {stageIndex < protocol.stages.length - 1 ? t('situationProtocol.next', 'Next →') : t('situationProtocol.continue', 'Continue')}
        </Button>
      </div>
    </div>
  );
}
