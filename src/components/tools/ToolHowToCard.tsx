import { useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface ToolHowTo {
  summary: string;
  steps: string[];
}

/**
 * A tool's "how to use it" guidance. The one-line summary shows by default,
 * with the steps folded behind "How it works". Tools that already show their
 * own description pass `foldSummary`, so the same explanation is not shown
 * twice above the exercise; their summary moves behind the toggle too.
 */
export function ToolHowToCard({ howTo, foldSummary = true }: { howTo: ToolHowTo; foldSummary?: boolean }) {
  // Toolkit exercises open under a photo header that already says what they
  // are, so by default the explanation starts folded behind "How it works".
  const { t } = useTranslation('tools');
  const [open, setOpen] = useState(false);
  const hasSteps = howTo.steps.length > 0;
  if (!howTo.summary && !hasSteps) return null;
  const toggle = (hasSteps || foldSummary) && (
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
    >
      {foldSummary && <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />}
      {t('common.howItWorks')}
      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
    </button>
  );
  const steps = hasSteps && open && (
    <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm text-muted-foreground">
      {howTo.steps.map((step, index) => <li key={index}>{step}</li>)}
    </ol>
  );
  if (foldSummary) {
    return (
      <div className={open ? 'rounded-lg bg-muted/50 px-4 py-3' : ''}>
        {toggle}
        {open && howTo.summary && <p className="mt-2 text-sm text-muted-foreground">{howTo.summary}</p>}
        {steps}
      </div>
    );
  }
  return (
    <div className="rounded-lg bg-muted/50 px-4 py-3">
      <div className="flex items-start gap-3">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="text-muted-foreground">{howTo.summary}</p>
          {toggle && <div className="mt-1">{toggle}</div>}
          {steps}
        </div>
      </div>
    </div>
  );
}
