import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScheduleVideoModal } from '@/components/communication';
import type { Client } from './types';

/**
 * Book a session, the same way from Home and Sessions: choose the client
 * (skipped when there is only one), then the date and time.
 */
export function useBookSession(activeClients: Client[], onAddClient?: () => void) {
  const { t } = useTranslation('therapist');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [client, setClient] = useState<Client | null>(null);
  const defaultName = t('homeView.defaultClientName');
  const bookable = activeClients.filter((c) => !!c.therapistClientId);
  const startBooking = () => {
    if (bookable.length === 1) setClient(bookable[0]);
    else setPickerOpen(true);
  };

  const bookingDialogs = (
    <>
      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('homeView.bookFor', 'Who is the session for?')}</DialogTitle>
            <DialogDescription>
              {bookable.length > 0
                ? t('homeView.bookForBody', 'Choose a client, then pick the date and time.')
                : t('homeView.bookNoClients', 'You need a client on your list before you can book a session.')}
            </DialogDescription>
          </DialogHeader>
          {bookable.length > 0 ? (
            <ul className="max-h-[50vh] space-y-2 overflow-y-auto py-1">
              {bookable.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => { setPickerOpen(false); setClient(c); }}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-card-border bg-card px-4 text-left text-[15px] font-medium text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="truncate">{c.profile.nickname || defaultName}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : onAddClient && (
            <button
              type="button"
              onClick={() => { setPickerOpen(false); onAddClient(); }}
              className="flex h-12 w-full items-center justify-center rounded-full bg-forest px-6 text-[15px] font-semibold text-forest-foreground hover:opacity-90"
            >
              {t('homeView.bookAddClient', 'Add a client')}
            </button>
          )}
        </DialogContent>
      </Dialog>
      {client?.therapistClientId && (
        <ScheduleVideoModal
          open
          onOpenChange={(open) => { if (!open) setClient(null); }}
          therapistClientId={client.therapistClientId}
          clientName={client.profile.nickname || defaultName}
        />
      )}
    </>
  );

  return { startBooking, bookingDialogs };
}
