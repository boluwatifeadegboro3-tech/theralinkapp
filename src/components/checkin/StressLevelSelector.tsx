import { motion } from 'framer-motion';

interface StressLevelSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

const stressLevels = [
  { emoji: '😌', label: 'Very calm', value: 2 },
  { emoji: '😊', label: 'Calm', value: 4 },
  { emoji: '😐', label: 'Neutral', value: 5 },
  { emoji: '😟', label: 'Stressed', value: 7 },
  { emoji: '😰', label: 'Very stressed', value: 9 },
];

export function StressLevelSelector({ value, onChange }: StressLevelSelectorProps) {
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

  return (
    <div className="space-y-4">
      <p className="text-base font-medium text-foreground">How stressed are you?</p>
      <div className="flex justify-between gap-2">
        {stressLevels.map((level, index) => {
          const isSelected = selectedIndex === index;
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
              <span className="text-2xl sm:text-3xl" role="img" aria-label={level.label}>
                {level.emoji}
              </span>
              <span className={`text-xs text-center ${isSelected ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                {level.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
