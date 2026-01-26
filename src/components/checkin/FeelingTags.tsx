import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { 
  CloudRain, Battery, Sparkles, Waves, Heart, Frown, 
  Sun, Users, Wind, BrainCircuit
} from 'lucide-react';

interface FeelingTagsProps {
  selected: string[];
  onChange: (tags: string[]) => void;
}

const feelingOptions = [
  { id: 'anxious', icon: Wind },
  { id: 'tired', icon: Battery },
  { id: 'hopeful', icon: Sparkles },
  { id: 'overwhelmed', icon: Waves },
  { id: 'grateful', icon: Heart },
  { id: 'frustrated', icon: Frown },
  { id: 'calm', icon: Sun },
  { id: 'lonely', icon: Users },
  { id: 'sad', icon: CloudRain },
  { id: 'focused', icon: BrainCircuit },
];

export function FeelingTags({ selected, onChange }: FeelingTagsProps) {
  const { t } = useTranslation('dashboard');

  const toggleTag = (tagId: string) => {
    if (selected.includes(tagId)) {
      onChange(selected.filter((t) => t !== tagId));
    } else {
      onChange([...selected, tagId]);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-base font-medium text-foreground">
        {t('checkIn.feelingsQuestion')} <span className="text-muted-foreground font-normal">{t('checkIn.feelingsOptional')}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {feelingOptions.map((feeling) => {
          const isSelected = selected.includes(feeling.id);
          const Icon = feeling.icon;
          const label = t(`feelings.${feeling.id}`);
          return (
            <motion.button
              key={feeling.id}
              type="button"
              onClick={() => toggleTag(feeling.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-colors ${
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}