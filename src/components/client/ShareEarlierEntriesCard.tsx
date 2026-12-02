import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { History } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

/**
 * Sharing with a therapist starts the day you connect. This is the deliberate
 * way to also share what you wrote before (share_my_earlier_entries). Single
 * entries can still be shared one at a time from History.
 */
export function ShareEarlierEntriesCard({ therapistName }: { therapistName: string }) {
  const { t } = useTranslation('dashboard');
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');

  const share = async () => {
    setStatus('saving');
    const { error } = await supabase.rpc('share_my_earlier_entries' as never);
    setStatus(error ? 'error' : 'done');
  };

  return (
    <section aria-labelledby="share-earlier-heading" className="rounded-2xl border border-card-border bg-card p-5">
      <div className="flex items-start gap-3">
        <History className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 id="share-earlier-heading" className="text-[15px] font-semibold text-foreground">
            {t('shareEarlier.title', 'What {{name}} can see', { name: therapistName })}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('shareEarlier.body', "Check-ins, writing and practices from the day you connected. Anything from before stays private unless you share it. You can share single entries from History, or everything at once here.")}
          </p>
          {status === 'done' ? (
            <p role="status" className="mt-3 text-sm font-medium text-foreground">
              {t('shareEarlier.done', 'Done. {{name}} can now see your earlier entries too.', { name: therapistName })}
            </p>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="mt-3 min-h-11 rounded-full" disabled={status === 'saving'}>
                  {t('shareEarlier.cta', 'Share my earlier entries')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('shareEarlier.confirmTitle', 'Share everything from before?')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('shareEarlier.confirmBody', "{{name}} will be able to see all your earlier check-ins, writing and practices. You can still make a single entry private again from History, and disconnecting stops all sharing.", { name: therapistName })}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('shareEarlier.cancel', 'Keep them private')}</AlertDialogCancel>
                  <AlertDialogAction onClick={() => void share()}>{t('shareEarlier.confirm', 'Share them')}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          {status === 'error' && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {t('shareEarlier.error', "That didn't work. Nothing was shared. Please try again.")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
