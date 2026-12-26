import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Eye, Lock, SlidersHorizontal } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { hasEarlierUnsharedEntries } from '@/lib/earlierEntries';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

function Item({ icon, title, body, children }: { icon: ReactNode; title: string; body: string; children?: ReactNode }) {
  return (
    <li className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest/10 text-forest" aria-hidden="true">{icon}</span>
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] font-semibold text-foreground">{title}</h3>
        <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
        {children}
      </div>
    </li>
  );
}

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
  const say = useSay();
  const { user } = useAuth();
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [hasEarlier, setHasEarlier] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    hasEarlierUnsharedEntries(user.id, connectedAt)
      .then((value) => { if (active) setHasEarlier(value); })
      .catch(() => { if (active) setHasEarlier(null); });
    return () => { active = false; };
  }, [user, connectedAt]);

  const share = async () => {
    setStatus('saving');
    const { error } = await supabase.rpc('share_my_earlier_entries' as never);
    setStatus(error ? 'error' : 'done');
  };

  const since = connectedAt ? format(new Date(connectedAt), 'd MMM yyyy') : '';

  return (
    <section aria-label={t('shareEarlier.title', 'What {{name}} can see', { name: therapistName })}>
      <ul className="divide-y divide-border">
        <Item
          icon={<Eye className="h-4 w-4" />}
          title={t('shareEarlier.sharedTitle', 'Shared with {{name}}', { name: therapistName })}
          body={since
            ? t('shareEarlier.sharedBody', 'The check-ins, writing and practices you share in Privacy.', { date: since })
            : t('shareEarlier.sharedBodyNew', 'The check-ins, writing and practices you share in Privacy.')}
        />
        <Item
          icon={<Lock className="h-4 w-4" />}
          title={t('shareEarlier.privateTitle', 'Stays private')}
          body={t('shareEarlier.privateBody', "Anything you turn off in Privacy or make private, and entries from before December 2026 you haven't shared.")}
        >
          {status === 'done' ? (
            <p role="status" className="mt-2 text-sm font-medium text-foreground">
              {t('shareEarlier.done', 'Done. {{name}} can now see your older entries too.', { name: therapistName })}
            </p>
          ) : hasEarlier ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="mt-3 min-h-10 rounded-full" disabled={status === 'saving'}>
                  {t('shareEarlier.cta', 'Share my older entries')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('shareEarlier.confirmTitle', 'Share your older entries?')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('shareEarlier.confirmBody', '{{name}} will be able to see your check-ins, writing and practices from before December 2026. You can still make a single entry private from History, and disconnecting stops all sharing.', { name: therapistName })}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('shareEarlier.cancel', 'Keep them private')}</AlertDialogCancel>
                  <AlertDialogAction onClick={() => void share()}>{t('shareEarlier.confirm', 'Share them')}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : hasEarlier === false ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {since
                ? t('shareEarlier.nothingEarlier', 'You have no older entries to share.', { date: since })
                : t('shareEarlier.nothingEarlierNew', 'You have no older entries to share.')}
            </p>
          ) : null}
          {status === 'error' && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {t('shareEarlier.error', "That didn't work. Nothing was shared. Please try again.")}
            </p>
          )}
        </Item>
        <Item
          icon={<SlidersHorizontal className="h-4 w-4" />}
          title={t('shareEarlier.controlTitle', 'You decide')}
          body={t('shareEarlier.controlBody', 'Turn whole types off in Privacy, or make one entry private from History.')}
        >
          <Link to="/settings/privacy" className="mt-3 flex min-h-11 w-fit items-center rounded-full bg-forest px-5 text-sm font-semibold text-forest-foreground hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            {say('Change what they can see')}
          </Link>
          <Link to="/history" className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
            {t('shareEarlier.openHistory', 'Open History')} <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Item>
      </ul>
    </section>
  );
}
