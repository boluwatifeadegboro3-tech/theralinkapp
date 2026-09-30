import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { TRIGGER_TAG_KEYS, type TriggerTag } from './types';
import { useTranslation } from 'react-i18next';

interface TagExitPhaseProps {
  onComplete: (tags: string[], customTrigger: string | null) => void;
}

export function TagExitPhase({ onComplete }: TagExitPhaseProps) {
  const { t } = useTranslation('emergency');
  const TRIGGER_TAGS = TRIGGER_TAG_KEYS.map((key) => t(`triggerTags.${key}`));
  const [selectedTags, setSelectedTags] = useState<TriggerTag[]>([]);
  const [customTrigger, setCustomTrigger] = useState('');

  const toggleTag = (tag: TriggerTag) => {
    haptics.tap();
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleContinue = () => {
    haptics.tap();
    onComplete(selectedTags, customTrigger.trim() || null);
  };

  return (
    <div className="flex flex-col px-6 py-8">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xl text-foreground font-light mb-2"
      >
        {t('tagExit.whatTriggered')}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-sm text-muted-foreground mb-6"
      >
        {t('tagExit.selectAny')}
      </motion.p>

      <div className="flex flex-wrap gap-2 mb-4">
        {TRIGGER_TAGS.map((tag, i) => (
          <motion.button
            key={tag}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            onClick={() => toggleTag(tag)}
            className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all active:scale-[0.97] ${
              selectedTags.includes(tag)
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {tag}
          </motion.button>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        <textarea
          value={customTrigger}
          onChange={(e) => setCustomTrigger(e.target.value.slice(0, 200))}
          className="w-full resize-none bg-transparent border border-border rounded-lg p-3 text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/30 text-sm leading-relaxed min-h-[80px]"
          placeholder={t('tagExit.describeTrigger')}
          maxLength={200}
        />
        <p className="text-xs text-muted-foreground/50 text-right mt-1">
          {customTrigger.length}/200
        </p>
      </motion.div>

      <div className="mt-auto">
        <Button onClick={handleContinue} className="w-full">
          {t('tagExit.continue')}
        </Button>
      </div>
    </div>
  );
}
