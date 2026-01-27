import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { haptics } from '@/utils/haptics';

interface CognitiveReleaseProps {
  onSubmit: (text: string) => void;
  onSkip: () => void;
}

const MAX_CHARS = 100;

export function CognitiveRelease({ onSubmit, onSkip }: CognitiveReleaseProps) {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim()) {
      haptics.tap();
      onSubmit(text.trim());
    }
  };

  const handleSkip = () => {
    haptics.tap();
    onSkip();
  };

  const charsRemaining = MAX_CHARS - text.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[400px] px-6"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-xl font-medium text-foreground mb-2">
          What is your mind stuck on?
        </h2>
        <p className="text-sm text-muted-foreground">
          One sentence only. This helps release it.
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-md mb-6">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          placeholder="Work stress, a conversation, uncertainty about..."
          className="min-h-[100px] resize-none text-base"
          autoFocus
        />
        <div className="flex justify-end mt-2">
          <span className={`text-xs ${charsRemaining < 20 ? 'text-destructive' : 'text-muted-foreground'}`}>
            {charsRemaining} characters left
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full max-w-md">
        <Button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className="w-full min-h-[56px]"
          size="lg"
        >
          Share with AI
        </Button>
        
        <Button
          variant="ghost"
          onClick={handleSkip}
          className="w-full text-muted-foreground hover:text-foreground"
        >
          Skip this step
        </Button>
      </div>

      {/* Reassurance */}
      <p className="text-xs text-muted-foreground text-center mt-6 max-w-xs">
        This is just for you. It helps your brain let go.
      </p>
    </motion.div>
  );
}
