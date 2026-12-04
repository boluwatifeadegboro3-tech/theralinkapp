import { useTranslation } from 'react-i18next';
import { UserPlus, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SessionRequestsCard } from './SessionRequestsCard';
import { ConsolePageHeader, ConsoleSection } from './console/ConsoleKit';

/**
 * Dedicated Requests view for the therapist workspace.
 * Wraps the unified SessionRequestsCard inbox (connection + session,
 * received + sent, with status filters) as its own full-page destination.
 */
export function TherapistRequestsView({ onAddClient }: { onAddClient?: () => void }) {
  const { t } = useTranslation('therapist');
  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full">
      <ConsolePageHeader
        eyebrow={t('therapistRequestsView.eyebrow', 'Waiting on you')}
        title={t('therapistRequestsView.title')}
        description={t('therapistRequestsView.subtitle')}
        actions={onAddClient ? (
          <Button size="sm" variant="outline" className="shrink-0 rounded-full h-8 px-3 text-xs" onClick={onAddClient}>
            <UserPlus className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
            {t('therapistRequestsView.addClient', 'Add client')}
          </Button>
        ) : undefined}
      />
      <ConsoleSection
        title={t('therapistRequestsView.inbox', 'Request inbox')}
        description={t('therapistRequestsView.inboxDesc', 'Connection and session requests, newest first.')}
        icon={Inbox}
        flush
        bodyClassName="p-4 sm:p-6"
      >
        <SessionRequestsCard />
      </ConsoleSection>
    </div>
  );
}
