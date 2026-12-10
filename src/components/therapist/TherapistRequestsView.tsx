import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import requestsPhoto from '@/assets/auth-forest-lake.webp';
import { SessionRequestsCard } from './SessionRequestsCard';

/**
 * Dedicated Requests view for the therapist workspace: a photo header with
 * the waiting count and Add client, then the unified request inbox
 * (people and sessions, received and sent).
 */
export function TherapistRequestsView({ onAddClient }: { onAddClient?: () => void }) {
  const { t } = useTranslation('therapist');
  const [waiting, setWaiting] = useState(0);
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
      <PhotoHeader
        image={requestsPhoto}
        title={t('therapistRequestsView.title')}
        subtitle={waiting > 0
          ? t('therapistRequestsView.waitingCount', '{{count}} waiting for you', { count: waiting })
          : t('therapistRequestsView.nothingWaiting', 'Nothing waiting right now')}
        corner={onAddClient && (
          <button
            type="button"
            onClick={onAddClient}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-card/90 px-4 text-sm font-semibold text-foreground"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {t('therapistRequestsView.addClient', 'Add client')}
          </button>
        )}
      />
      <SessionRequestsCard onOpenCountChange={setWaiting} />
    </div>
  );
}
