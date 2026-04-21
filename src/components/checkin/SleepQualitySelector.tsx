import { motion } from 'framer-motion';

interface SleepQualitySelectorProps {
  value: number | null;
  onChange: (value: number) => void;
}

const SLEEP_LEVELS = [
  { emoji: '😩', label: 'Very poor', value: 1 },
  { emoji: '😴', label: 'Poor', value: 2 },
  { emoji: '😐', label: 'Okay', value: 3 },
  { emoji: '🙂', label: 'Good', value: 4 },
  { emoji: '🌟', label: 'Excellent', value: 5 },
];

export function SleepQualitySelector({ value, onChange }: SleepQualitySelectorProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {SLEEP_LEVELS.map((s) => {
          const isSelected = value === s.value;
          return (
            <motion.button
              key={s.value}
              type="button"
              onClick={() => onChange(s.value)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              animate={isSelected ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.2 }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-colors ${
                isSelected
                  ? 'bg-primary/10 border-primary'
                  : 'bg-card border-border hover:bg-muted'
              }`}
              aria-label={`Sleep quality ${s.label}`}
            >
              <span className="text-3xl">{s.emoji}</span>
              <span className={`text-xs font-medium text-center leading-tight ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                {s.label}
              </span>
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground pt-1">Tap to select — we'll move on automatically</p>
    </div>
  );
}
