import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';

const LEARNING_OPTIONS = [
  { id: 'handle', label: 'I can handle it', emoji: '💪' },
  { id: 'support', label: 'I need support', emoji: '🤝' },
  { id: 'rest', label: 'I need rest', emoji: '😴' },
  { id: 'pass', label: 'It will pass', emoji: '🌊' },
];

const HELPFUL_OPTIONS = [
  { id: 'breathing', label: 'Breathing', emoji: '🌬️' },
  { id: 'naming', label: 'Naming it', emoji: '🏷️' },
  { id: 'reframing', label: 'Reframing', emoji: '🔄' },
  { id: 'action', label: 'The action step', emoji: '👣' },
  { id: 'thera', label: 'Talking to Thera', emoji: '💬' },
];

interface ReflectionCaptureProps {
  onComplete: (learning: string, mostHelpful: string) => void;
}

export function ReflectionCapture({ onComplete }: ReflectionCaptureProps) {
  const { t } = useTranslation('emergency');
  const [step, setStep] = useState<'learning' | 'helpful'>('learning');
  const [learning, setLearning] = useState<string | null>(null);

  const handleLearning = (id: string) => {
    haptics.tap();
    setLearning(id);
    setStep('helpful');
  };

  const handleHelpful = (id: string) => {
    haptics.tap();
    onComplete(learning!, id);
  };

  return (
    <div className="flex flex-col px-6 py-8">
      <AnimatePresence mode="wait">
        {step === 'learning' ? (
          <motion.div
            key="learning"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col flex-1"
          >
            <p className="text-xl text-foreground font-light mb-2">{t('reflectionCapture.quickReflection', 'Quick reflection')}</p>
            <p className="text-sm text-muted-foreground mb-6">{t('reflectionCapture.whatDidYouLearn', 'What did you learn?')}</p>
            <div className="flex flex-col gap-2">
              {LEARNING_OPTIONS.map((opt) => (
                <Button
                  key={opt.id}
                  variant="outline"
                  onClick={() => handleLearning(opt.id)}
                  className="w-full justify-start text-left h-auto py-3 px-4 active:scale-[0.98]"
                >
                  <span className="mr-3 text-lg">{opt.emoji}</span>
                  <span className="text-sm">{t(`reflectionCapture.learningOptions.${opt.id}`, opt.label)}</span>
                </Button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="helpful"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col flex-1"
          >
            <p className="text-xl text-foreground font-light mb-2">{t('reflectionCapture.almostDone', 'Almost done')}</p>
            <p className="text-sm text-muted-foreground mb-6">{t('reflectionCapture.whatHelpedMost', 'What helped most?')}</p>
            <div className="flex flex-col gap-2">
              {HELPFUL_OPTIONS.map((opt) => (
                <Button
                  key={opt.id}
                  variant="outline"
                  onClick={() => handleHelpful(opt.id)}
                  className="w-full justify-start text-left h-auto py-3 px-4 active:scale-[0.98]"
                >
                  <span className="mr-3 text-lg">{opt.emoji}</span>
                  <span className="text-sm">{t(`reflectionCapture.helpfulOptions.${opt.id}`, opt.label)}</span>
                </Button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
