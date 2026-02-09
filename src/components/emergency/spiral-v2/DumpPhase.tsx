import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';

interface DumpPhaseProps {
  onComplete: (text: string | null) => void;
}

export function DumpPhase({ onComplete }: DumpPhaseProps) {
  const [text, setText] = useState('');
  const [locked, setLocked] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTimeout(() => textareaRef.current?.focus(), 300);
  }, []);

  const handleSubmit = () => {
    if (text.trim()) {
      setLocked(true);
      haptics.tap();
      setTimeout(() => onComplete(text.trim()), 1200);
    }
  };

  const handleSkip = () => {
    haptics.tap();
    onComplete(null);
  };

  return (
    <div className="flex flex-col h-full px-6 py-8">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xl text-foreground font-light mb-2"
      >
        Get it out of your head.
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-muted-foreground mb-6"
      >
        Write whatever is in your mind. No one reads this but you.
      </motion.p>

      <div className="flex-1 relative">
        {locked ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full rounded-lg bg-muted/30 border border-border p-4 overflow-y-auto"
          >
            <div className="flex items-center gap-2 mb-3 text-muted-foreground">
              <Lock className="h-3.5 w-3.5" />
              <span className="text-xs">Contained</span>
            </div>
            <p className="text-sm text-muted-foreground/50 whitespace-pre-wrap leading-relaxed">
              {text}
            </p>
          </motion.div>
        ) : (
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-full resize-none bg-transparent border border-border rounded-lg p-4 text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/30 text-sm leading-relaxed"
            placeholder="Just start typing..."
          />
        )}
      </div>

      {!locked && (
        <div className="flex gap-3 mt-4">
          <Button
            variant="ghost"
            onClick={handleSkip}
            className="text-muted-foreground"
          >
            Nothing to say
          </Button>
          <Button
            variant="default"
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="flex-1"
          >
            <Lock className="h-4 w-4 mr-2" />
            Lock it away
          </Button>
        </div>
      )}
    </div>
  );
}
