import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SessionRequestsCard } from './SessionRequestsCard';

/**
 * Dedicated Requests view for the therapist workspace.
 * Wraps the unified SessionRequestsCard inbox (connection + session,
 * received + sent, with status filters) as its own full-page destination.
 */
export function TherapistRequestsView({ onAddClient }: { onAddClient?: () => void }) {
  const { t } = useTranslation('therapist');
  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div className="min-w-0">
        <h2 className="text-xl font-semibold text-foreground">{t('therapistRequestsView.title')}</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {t('therapistRequestsView.subtitle')}
        </p>
        </div>
        {onAddClient && (
          <Button size="sm" variant="outline" className="shrink-0 rounded-full h-8 px-3 text-xs" onClick={onAddClient}>
            <UserPlus className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
            {t('therapistRequestsView.addClient', 'Add client')}
          </Button>
        )}
      </div>
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <SessionRequestsCard />
      </div>
    </div>
  );
}
