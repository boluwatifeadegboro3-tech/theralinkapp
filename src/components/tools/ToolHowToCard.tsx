import { Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface ToolHowTo {
  summary: string;
  steps: string[];
}

/**
 * A tool's "how to use it" guidance, shown on its landing view so a person
 * knows what to do before they start — the Toolkit equivalent of Skills'
 * GuidedSteps intro, but a static read rather than a paced walkthrough
 * since most tools here are multi-field forms, not a single guided
 * sequence.
 */
export function ToolHowToCard({ howTo }: { howTo: ToolHowTo }) {
  const { t } = useTranslation('tools');
  return (
    <div className="rounded-lg bg-muted/50 p-4">
      <div className="flex items-start gap-3">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <div className="text-sm">
          <p className="mb-1 font-medium">{t('common.howItWorks')}</p>
          <p className="text-muted-foreground">{howTo.summary}</p>
          {howTo.steps.length > 0 && (
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-muted-foreground">
              {howTo.steps.map((step, index) => <li key={index}>{step}</li>)}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
