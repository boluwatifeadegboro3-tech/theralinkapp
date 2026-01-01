import { motion } from 'framer-motion';

interface EmojiMoodSelectorProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

const moods = [
  { emoji: '😔', label: 'Very low', value: 2 },
  { emoji: '😕', label: 'Low', value: 4 },
  { emoji: '😐', label: 'Neutral', value: 5 },
  { emoji: '🙂', label: 'Good', value: 7 },
  { emoji: '😊', label: 'Great', value: 9 },
];

export function EmojiMoodSelector({ value, onChange, label }: EmojiMoodSelectorProps) {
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

  return (
    <div className="space-y-4">
      <p className="text-base font-medium text-foreground">{label}</p>
      <div className="flex justify-between gap-2">
        {moods.map((mood, index) => {
          const isSelected = selectedIndex === index;
          return (
            <motion.button
              key={mood.value}
              type="button"
              onClick={() => onChange(mood.value)}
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
              <span className="text-2xl sm:text-3xl" role="img" aria-label={mood.label}>
                {mood.emoji}
              </span>
              <span className={`text-xs ${isSelected ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                {mood.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
