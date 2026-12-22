import { ChevronDown, Plus, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

interface TherapistEmptyStateProps {
  onAddFirstClient: () => void;
  onBrowseAnyway: () => void;
  /** Practice run with an imaginary client; nothing is emailed. */
  onTryExample?: () => void;
}

/**
 * Replaces the entire dashboard body when a therapist has zero clients
 * (active OR pending). One step, one button. no wall of features.
 */
export function TherapistEmptyState({
  onAddFirstClient,
  onBrowseAnyway,
  onTryExample,
}: TherapistEmptyStateProps) {
  const { t } = useTranslation('therapist');
  return (
    <div className="px-5 md:px-8 py-10 max-w-xl mx-auto md:mx-0">
      <div className="rounded-[24px] border border-card-border bg-card px-6 py-9 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
          <UserPlus className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl sm:text-[28px] leading-tight text-foreground">
          {t('therapistEmptyState.headingShort', 'Add your first client')}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('therapistEmptyState.subtitleShort', 'Your dashboard fills in from there.')}
        </p>
        <Button onClick={onAddFirstClient} size="lg" className="mt-6 rounded-full h-12 px-7">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('therapistEmptyState.addClient', 'Add a client')}
        </Button>
      </div>

      {onTryExample && (
        <details className="group mt-3 rounded-[20px] border border-card-border bg-card">
          <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-[15px] font-semibold text-foreground">{t('therapistEmptyState.exampleTitle', 'Practise with an example client')}</span>
              <span className="block text-[13px] text-muted-foreground">{t('therapistEmptyState.exampleHint', 'No email is sent')}</span>
            </span>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5">
            <Button onClick={onTryExample} variant="outline" className="h-11 w-full rounded-full">{t('therapistEmptyState.addExample', 'Add example client')}</Button>
          </div>
        </details>
      )}

      <button
        type="button"
        onClick={onBrowseAnyway}
        className="mx-auto mt-5 block min-h-[44px] text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
      >
        {t('therapistEmptyState.browseConsole', 'Browse the console')}
      </button>
    </div>
  );
}
