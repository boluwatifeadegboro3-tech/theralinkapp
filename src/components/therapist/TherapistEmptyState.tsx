import { UserPlus } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

interface TherapistEmptyStateProps {
  onAddFirstClient: () => void;
  onBrowseAnyway: () => void;
}

/**
 * Replaces the entire dashboard body when a therapist has zero clients
 * (active OR pending). One step, one button. no wall of features.
 */
export function TherapistEmptyState({
  onAddFirstClient,
  onBrowseAnyway,
}: TherapistEmptyStateProps) {
  const { t } = useTranslation('therapist');
  return (
    <div className="px-5 md:px-8 py-10 max-w-2xl mx-auto md:mx-0">
      <div
        className="rounded-[24px] border-[1.5px] border-card-border bg-card p-8 sm:p-10 text-center"
        style={{
          background:
            'linear-gradient(135deg, hsl(var(--surface-warm)) 0%, hsl(var(--background)) 100%)',
        }}
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
          <UserPlus className="h-6 w-6" />
        </div>

        <h2 className="font-display font-light text-2xl sm:text-[28px] leading-tight text-foreground">
          <Trans i18nKey="therapistEmptyState.heading" t={t}>
            {'Add your first client to see '}<em className="font-display italic text-primary not-italic font-normal">Theralink</em>{' work.'}
          </Trans>
        </h2>

        <p className="mt-3 text-sm text-muted-foreground max-w-sm mx-auto">
          {t('therapistEmptyState.subtitle')}
        </p>

        <Button
          onClick={onAddFirstClient}
          size="lg"
          className="mt-6 rounded-full h-11 px-6"
        >
          {t('therapistEmptyState.addFirstClient')}
        </Button>

        <button
          type="button"
          onClick={onBrowseAnyway}
          className="block mx-auto mt-4 text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
        >
          {t('therapistEmptyState.browseAnyway')}
        </button>
      </div>
    </div>
  );
}
