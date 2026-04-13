import { motion } from 'framer-motion';
import { getFeelingOptions } from './content';
import type { SpiralFeeling } from './types';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';

interface OrientationScreenProps {
  onSelect: (feeling: SpiralFeeling) => void;
}

export function OrientationScreen({ onSelect }: OrientationScreenProps) {
  const { t } = useTranslation('emergency');
  const feelingOptions = getFeelingOptions();

  const handleSelect = (feeling: SpiralFeeling) => {
    haptics.tap();
    onSelect(feeling);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center px-6 py-8"
    >
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-xl sm:text-2xl font-medium text-foreground text-center mb-8"
      >
        {t('orientation.title')}
      </motion.p>

      <div className="w-full max-w-sm space-y-3">
        {feelingOptions.map((option, index) => (
          <motion.button
            key={option.value}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + index * 0.1, duration: 0.4 }}
            onClick={() => handleSelect(option.value)}
            className="w-full min-h-[56px] px-5 py-4 text-left text-foreground bg-muted/50 hover:bg-muted rounded-xl transition-colors active:scale-[0.98]"
          >
            {option.label}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
