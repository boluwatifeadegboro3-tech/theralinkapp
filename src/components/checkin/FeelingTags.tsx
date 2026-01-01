import { motion } from 'framer-motion';
import { 
  CloudRain, Battery, Sparkles, Waves, Heart, Frown, 
  Sun, Users, Wind, BrainCircuit
} from 'lucide-react';

interface FeelingTagsProps {
  selected: string[];
  onChange: (tags: string[]) => void;
}

const feelingOptions = [
  { id: 'anxious', label: 'Anxious', icon: Wind },
  { id: 'tired', label: 'Tired', icon: Battery },
  { id: 'hopeful', label: 'Hopeful', icon: Sparkles },
  { id: 'overwhelmed', label: 'Overwhelmed', icon: Waves },
  { id: 'grateful', label: 'Grateful', icon: Heart },
  { id: 'frustrated', label: 'Frustrated', icon: Frown },
  { id: 'calm', label: 'Calm', icon: Sun },
  { id: 'lonely', label: 'Lonely', icon: Users },
  { id: 'sad', label: 'Sad', icon: CloudRain },
  { id: 'focused', label: 'Focused', icon: BrainCircuit },
];

export function FeelingTags({ selected, onChange }: FeelingTagsProps) {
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
        What feelings are present? <span className="text-muted-foreground font-normal">(optional)</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {feelingOptions.map((feeling) => {
          const isSelected = selected.includes(feeling.id);
          const Icon = feeling.icon;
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
              {feeling.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
