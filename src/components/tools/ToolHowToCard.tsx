import { useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface ToolHowTo {
  summary: string;
  steps: string[];
}

/**
 * A tool's "how to use it" guidance, folded behind one "How it works" tap.
 * The tool's own description already says what it is for, so repeating a
 * summary above the exercise only pushed the exercise down the screen.
 */
export function ToolHowToCard({ howTo }: { howTo: ToolHowTo }) {
  const { t } = useTranslation('tools');
  const [open, setOpen] = useState(false);
  const hasSteps = howTo.steps.length > 0;
  if (!howTo.summary && !hasSteps) return null;
  return (
    <div className={open ? 'rounded-lg bg-muted/50 px-4 py-3' : ''}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t('common.howItWorks')}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="mt-2 space-y-2 text-sm text-muted-foreground">
          {howTo.summary && <p>{howTo.summary}</p>}
          {hasSteps && (
            <ol className="list-decimal space-y-1 pl-4">
              {howTo.steps.map((step, index) => <li key={index}>{step}</li>)}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
