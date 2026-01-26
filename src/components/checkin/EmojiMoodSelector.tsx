import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface EmojiMoodSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export function EmojiMoodSelector({ value, onChange }: EmojiMoodSelectorProps) {
  const { t } = useTranslation('dashboard');

  const moods = [
    { emoji: '😔', labelKey: 'mood.veryLow', value: 2 },
    { emoji: '😕', labelKey: 'mood.low', value: 4 },
    { emoji: '😐', labelKey: 'mood.neutral', value: 5 },
    { emoji: '🙂', labelKey: 'mood.good', value: 7 },
    { emoji: '😊', labelKey: 'mood.great', value: 9 },
  ];

  // Find closest mood based on value
  const getSelectedIndex = () => {
    let closest = 0;
    let minDiff = Math.abs(moods[0].value - value);
    moods.forEach((mood, index) => {
      const diff = Math.abs(mood.value - value);
      if (diff < minDiff) {
        minDiff = diff;
        closest = index;
      }
    });
    return closest;
  };

  const selectedIndex = getSelectedIndex();
  const label = t('checkIn.moodQuestion');

  return (
    <fieldset className="space-y-4">
      <legend className="text-base font-medium text-foreground">{label}</legend>
      <div 
        className="flex justify-between gap-2" 
        role="radiogroup" 
        aria-label={label}
      >
        {moods.map((mood, index) => {
          const isSelected = selectedIndex === index;
          const moodLabel = t(mood.labelKey);
          return (
            <motion.button
              key={mood.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${moodLabel} mood`}
              onClick={() => onChange(mood.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  const nextIndex = (index + 1) % moods.length;
                  onChange(moods[nextIndex].value);
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  const prevIndex = (index - 1 + moods.length) % moods.length;
                  onChange(moods[prevIndex].value);
                }
              }}
              tabIndex={isSelected ? 0 : -1}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-primary/15 border-2 border-primary'
                  : 'bg-muted/50 border-2 border-transparent hover:bg-muted'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.2 }}
            >
              <span className="text-2xl sm:text-3xl" aria-hidden="true">
                {mood.emoji}
              </span>
              <span className={`text-xs ${isSelected ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                {moodLabel}
              </span>
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}