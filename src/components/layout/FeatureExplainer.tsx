import { Info } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface FeatureExplainerProps {
  title: string;
  /** What this feature IS. One clear sentence. */
  what: string;
  /** What it DOES for the user. One or two sentences. */
  does: string;
  /** When it's best used. Optional short sentence. */
  when?: string;
  className?: string;
}

/**
 * A small (i) info button that opens a plain-English explanation
 * of what a Theralink surface is for. Use next to card headings so
 * users always understand each feature at a glance.
 */
export function FeatureExplainer({ title, what, does, when, className }: FeatureExplainerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`What is ${title}?`}
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors ${className ?? ''}`}
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" side="bottom" className="w-72 p-4 text-sm">
        <p className="font-semibold text-foreground mb-2">{title}</p>
        <div className="space-y-2 text-foreground/85 leading-snug">
          <p><span className="font-medium text-primary">What it is. </span>{what}</p>
          <p><span className="font-medium text-primary">What it does. </span>{does}</p>
          {when && (
            <p><span className="font-medium text-primary">When to use it. </span>{when}</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
