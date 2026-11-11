import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getToolkitMomentSuggestion } from '@/lib/momentRecommendations';

/**
 * Toolkit -> Moment nudge (Stage C3, symmetric to the Moment -> Toolkit
 * suggestion MomentReflection already shows via getRecommendedActions).
 * Finishing a Toolkit exercise can point toward the Moment flow built
 * around the same underlying approach -- the reverse direction.
 *
 * Rendered next to a Toolkit exercise's own CompletionCheck, and only
 * when getToolkitMomentSuggestion has a defensible pairing for that
 * tool_type. Most tool_types render nothing here; this is deliberate,
 * the same conservative stance as the Moment-side lookup it mirrors, not
 * a loading or error state.
 */
export function ToolkitMomentSuggestionLink({ toolType, className }: { toolType: string; className?: string }) {
  const { t } = useTranslation(['common', 'moments']);
  const [dismissed, setDismissed] = useState(false);
  const suggestion = getToolkitMomentSuggestion(toolType);
  if (!suggestion || dismissed) return null;

  return (
    <div className={className ?? 'flex items-center justify-center gap-1.5'}>
      <Link
        to={suggestion.to}
        className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
      >
        {t(`grid.${suggestion.labelKey}`, { ns: 'moments' })} <ArrowRight className="h-3 w-3" />
      </Link>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={t('aria.dismiss', { ns: 'common' })}
        className="p-1 text-muted-foreground hover:text-foreground"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
