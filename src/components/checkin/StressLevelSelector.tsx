import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface StressLevelSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export function StressLevelSelector({ value, onChange }: StressLevelSelectorProps) {
  const { t } = useTranslation('dashboard');

  const stressLevels = [
    { emoji: '😌', labelKey: 'stress.veryCalm', value: 2 },
    { emoji: '😊', labelKey: 'stress.calm', value: 4 },
    { emoji: '😐', labelKey: 'stress.neutral', value: 5 },
    { emoji: '😟', labelKey: 'stress.stressed', value: 7 },
    { emoji: '😰', labelKey: 'stress.veryStressed', value: 9 },
  ];

  // Find closest level based on value
  const getSelectedIndex = () => {
    let closest = 0;
    let minDiff = Math.abs(stressLevels[0].value - value);
    stressLevels.forEach((level, index) => {
      const diff = Math.abs(level.value - value);
      if (diff < minDiff) {
        minDiff = diff;
        closest = index;
      }
    });
    return closest;
  };

  const selectedIndex = getSelectedIndex();
  const label = t('checkIn.stressQuestion');

  return (
    <div className="space-y-4">
      <p className="text-base font-medium text-foreground">{label}</p>
      <div className="flex justify-between gap-2">
        {stressLevels.map((level, index) => {
          const isSelected = selectedIndex === index;
          const levelLabel = t(level.labelKey);
          return (
            <motion.button
              key={level.value}
              type="button"
              onClick={() => onChange(level.value)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors flex-1 ${
                isSelected
                  ? 'bg-primary/15 border-2 border-primary'
                  : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.2 }}
            >
              <span className="text-2xl sm:text-3xl" role="img" aria-label={levelLabel}>
                {level.emoji}
              </span>
              <span className={`text-xs text-center ${isSelected ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                {levelLabel}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}