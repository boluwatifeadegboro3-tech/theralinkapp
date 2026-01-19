import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface QuickRepliesProps {
  onSelect: (reply: string) => void;
  disabled?: boolean;
}

const QUICK_REPLIES = [
  "That helps, thanks",
  "Walk me through it",
  "I need something else",
];

export function QuickReplies({ onSelect, disabled }: QuickRepliesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="flex flex-wrap gap-2 mt-2 ml-11"
    >
      {QUICK_REPLIES.map((reply, i) => (
        <motion.div
          key={reply}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 + i * 0.1 }}
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSelect(reply)}
            disabled={disabled}
            className="text-xs rounded-full h-7 px-3 bg-background hover:bg-accent"
          >
            {reply}
          </Button>
        </motion.div>
      ))}
    </motion.div>
  );
}
