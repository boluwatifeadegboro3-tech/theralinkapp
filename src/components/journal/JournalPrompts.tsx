import { useState, useMemo } from 'react';
import { Lightbulb, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

const PROMPTS = {
  morning: [
    "What's one thing you're looking forward to today?",
    "How did you sleep? What's your energy like this morning?",
    "What intention do you want to set for today?",
    "What's weighing on your mind before the day starts?",
    "Name one thing you're grateful for right now.",
  ],
  evening: [
    "What was the hardest moment today, and how did you handle it?",
    "What's one thing you want to let go of before sleep?",
    "What went better than expected today?",
    "How did you take care of yourself today?",
    "What do you wish you'd done differently today?",
  ],
  neutral: [
    "What emotion is most present for you right now?",
    "What triggered any stress or tension recently?",
    "What would help you feel more grounded today?",
    "What's something you've been avoiding thinking about?",
    "What does support look like for you right now?",
  ],
  low_mood: [
    "What's one small thing that brought comfort recently?",
    "Who or what helped you feel slightly less alone?",
    "What does your body need right now?",
    "What would you say to a friend feeling the way you do?",
    "What's one tiny step you could take today?",
  ],
  high_stress: [
    "What's the main source of pressure right now?",
    "What's within your control, and what isn't?",
    "What has helped you decompress before?",
    "What do you need that you're not getting?",
    "If stress had a shape, what would it look like?",
  ],
};

type PromptCategory = keyof typeof PROMPTS;

interface JournalPromptsProps {
  mood?: number;
  onSelect: (prompt: string) => void;
  className?: string;
}

function getCategory(mood?: number): PromptCategory {
  const hour = new Date().getHours();
  if (mood !== undefined && mood <= 3) return 'low_mood';
  if (mood !== undefined && mood >= 8) return 'morning';
  if (hour < 11) return 'morning';
  if (hour >= 19) return 'evening';
  if (mood !== undefined && mood < 5) return 'high_stress';
  return 'neutral';
}

function getShuffled<T>(arr: T[], seed = 0): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (seed + i * 7) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function JournalPrompts({ mood, onSelect, className }: JournalPromptsProps) {
  const { t } = useTranslation('dashboard');
  const [seed, setSeed] = useState(0);

  const prompts = useMemo(() => {
    const category = getCategory(mood);
    const base = PROMPTS[category];
    // Also mix in one from neutral for variety
    const bonus = PROMPTS.neutral;
    return getShuffled([...base, ...bonus], seed).slice(0, 3);
  }, [mood, seed]);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Need inspiration?</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={() => setSeed(s => s + 1)}
          type="button"
        >
          <RefreshCw className="w-3 h-3 mr-1" />
          Refresh
        </Button>
      </div>
      <div className="flex flex-col gap-1.5">
        {prompts.map((prompt, i) => (
          <button
            key={`${seed}-${i}`}
            type="button"
            onClick={() => onSelect(prompt)}
            className="text-left text-xs px-3 py-2 rounded-lg border border-border bg-muted/40 hover:bg-muted hover:border-primary/30 transition-colors text-muted-foreground hover:text-foreground"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
