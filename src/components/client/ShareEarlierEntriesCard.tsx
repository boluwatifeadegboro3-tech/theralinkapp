import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { History } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { hasEarlierUnsharedEntries } from '@/lib/earlierEntries';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

/**
 * Sharing with a therapist starts the day you connect. This is the deliberate
 * way to also share what you wrote before (share_my_earlier_entries). Single
 * entries can still be shared one at a time from History.
 *
 * The offer to share earlier entries only appears for people who actually have
 * unshared entries from before they connected; new users just see what is shared.
 */
export function ShareEarlierEntriesCard({ therapistName, connectedAt }: { therapistName: string; connectedAt: string | null }) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [hasEarlier, setHasEarlier] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    hasEarlierUnsharedEntries(user.id, connectedAt)
      .then((value) => { if (active) setHasEarlier(value); })
      .catch(() => { if (active) setHasEarlier(false); });
    return () => { active = false; };
  }, [user, connectedAt]);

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
            {hasEarlier
              ? t('shareEarlier.body', "Check-ins, writing and practices from the day you connected. Anything from before stays private unless you share it. You can share single entries from History, or everything at once here.")
              : t('shareEarlier.bodyNew', 'Check-ins, writing and practices from the day you connected. You can make any single entry private from History.')}
          </p>
          {status === 'done' ? (
            <p role="status" className="mt-3 text-sm font-medium text-foreground">
              {t('shareEarlier.done', 'Done. {{name}} can now see your earlier entries too.', { name: therapistName })}
            </p>
          ) : !hasEarlier ? null : (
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
