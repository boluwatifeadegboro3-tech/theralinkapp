import { motion } from 'framer-motion';

interface EnergyLevelSelectorProps {
  value: number | null;
  onChange: (value: number) => void;
}

const ENERGY_LEVELS = [
  { emoji: '🪫', label: 'Depleted', value: 1 },
  { emoji: '😪', label: 'Low', value: 2 },
  { emoji: '😌', label: 'Steady', value: 3 },
  { emoji: '⚡', label: 'High', value: 4 },
  { emoji: '🔋', label: 'Energised', value: 5 },
];

export function EnergyLevelSelector({ value, onChange }: EnergyLevelSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {ENERGY_LEVELS.map((e) => {
          const isSelected = value === e.value;
          return (
            <motion.button
              key={e.value}
              type="button"
              onClick={() => onChange(e.value)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              animate={isSelected ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.2 }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-colors ${
                isSelected
                  ? 'bg-primary/10 border-primary'
                  : 'bg-card border-border hover:bg-muted'
              }`}
              aria-label={`Energy ${e.label}`}
            >
              <span className="text-3xl">{e.emoji}</span>
              <span className={`text-xs font-medium text-center leading-tight ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                {e.label}
              </span>
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground pt-1">Tap to select — we'll move on automatically</p>
    </div>
  );
}
