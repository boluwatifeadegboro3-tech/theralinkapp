import { useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface ToolHowTo {
  summary: string;
  steps: string[];
}

/**
 * A tool's "how to use it" guidance. Shows a one-line summary and keeps the
 * step list folded behind a tap, so the exercise itself stays at the top of
 * the screen instead of being pushed down by instructions.
 */
export function ToolHowToCard({ howTo }: { howTo: ToolHowTo }) {
  const { t } = useTranslation('tools');
  const [open, setOpen] = useState(false);
  const hasSteps = howTo.steps.length > 0;
  return (
    <div className="rounded-lg bg-muted/50 px-4 py-3">
      <div className="flex items-start gap-3">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="text-muted-foreground">{howTo.summary}</p>
          {hasSteps && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              {t('common.howItWorks')}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
          {hasSteps && open && (
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-muted-foreground">
              {howTo.steps.map((step, index) => <li key={index}>{step}</li>)}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
