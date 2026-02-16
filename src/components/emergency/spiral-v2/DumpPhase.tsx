import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { CRISIS_KEYWORDS } from './types';

interface DumpPhaseProps {
  onComplete: (text: string | null, shareWithThera: boolean, hasCrisisContent?: boolean) => void;
}

function detectCrisisContent(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lower.includes(keyword));
}

export function DumpPhase({ onComplete }: DumpPhaseProps) {
  const [text, setText] = useState('');
  const [locked, setLocked] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTimeout(() => textareaRef.current?.focus(), 300);
  }, []);

  const handleLock = () => {
    if (text.trim()) {
      setLocked(true);
      haptics.tap();
      const hasCrisis = detectCrisisContent(text);
      setTimeout(() => onComplete(text.trim(), false, hasCrisis), 1200);
    }
  };

  const handleShare = () => {
    if (text.trim()) {
      setLocked(true);
      haptics.tap();
      const hasCrisis = detectCrisisContent(text);
      setTimeout(() => onComplete(text.trim(), true, hasCrisis), 1200);
    }
  };

  const handleSkip = () => {
    haptics.tap();
    onComplete(null, false, false);
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-8">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-xl text-foreground font-light mb-2"
      >
        Write down what happened.
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-sm text-muted-foreground mb-6"
      >
        Get it out of your head. Keep it private, or share it with Thera to talk through.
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
        <div className="flex flex-col gap-2 mt-4">
          <div className="flex gap-2">
            <Button
              variant="default"
              onClick={handleLock}
              disabled={!text.trim()}
              className="flex-1"
            >
              <Lock className="h-4 w-4 mr-2" />
              Lock it away
            </Button>
            <Button
              variant="secondary"
              onClick={handleShare}
              disabled={!text.trim()}
              className="flex-1"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Share with Thera
            </Button>
          </div>
          <Button
            variant="ghost"
            onClick={handleSkip}
            className="text-muted-foreground"
          >
            Nothing to say
          </Button>
        </div>
      )}
    </div>
  );
}
