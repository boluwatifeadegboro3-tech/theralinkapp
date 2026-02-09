import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { TRIGGER_TAGS, type TriggerTag } from './types';

interface TagExitPhaseProps {
  onComplete: (tags: string[], stabilised: boolean) => void;
  onLoopBack: () => void;
}

export function TagExitPhase({ onComplete, onLoopBack }: TagExitPhaseProps) {
  const [selectedTags, setSelectedTags] = useState<TriggerTag[]>([]);
  const [showExit, setShowExit] = useState(false);

  const toggleTag = (tag: TriggerTag) => {
    haptics.tap();
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleContinue = () => {
    setShowExit(true);
  };

  const handleStabilised = (yes: boolean) => {
    haptics.tap();
    if (yes) {
      haptics.complete();
      onComplete(selectedTags, true);
    } else {
      onLoopBack();
    }
  };

  return (
    <div className="flex flex-col h-full px-6 py-8">
      {!showExit ? (
        <>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl text-foreground font-light mb-2"
          >
            What triggered this?
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm text-muted-foreground mb-8"
          >
            Select any that apply. This helps track patterns.
          </motion.p>

          <div className="flex flex-wrap gap-2 mb-8">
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

          <div className="mt-auto">
            <Button onClick={handleContinue} className="w-full">
              Continue
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center flex-1">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xl text-foreground font-light mb-8 text-center"
          >
            Has your state stabilised?
          </motion.p>

          <div className="flex gap-3 w-full max-w-xs">
            <Button
              variant="outline"
              onClick={() => handleStabilised(false)}
              className="flex-1"
            >
              Not yet
            </Button>
            <Button
              onClick={() => handleStabilised(true)}
              className="flex-1"
            >
              Yes
            </Button>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xs text-muted-foreground mt-4 text-center"
          >
            "Not yet" returns to breathing.
          </motion.p>
        </div>
      )}
    </div>
  );
}
