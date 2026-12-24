import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, MessageCirclePlus, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { goToPayment } from '@/lib/goToPayment';

export interface TheraPlusStatus {
  plan: 'free' | 'plus';
  periodEnd: string | null;
  cancelling: boolean;
}

const formatDay = (iso: string | null, locale: string) =>
  iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '';

/** Settings › Thera Plus, for existing subscribers only: see the plan, cancel it, keep it, or open receipts. */
export function TheraPlusSettings() {
  const { t, i18n } = useTranslation('settings');
  const { toast } = useToast();
  const [status, setStatus] = useState<TheraPlusStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<null | 'start' | 'cancel' | 'resume' | 'portal'>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const call = useCallback(async (action: 'status' | 'cancel' | 'resume' | 'portal') => {
    const { data, error } = await supabase.functions.invoke('thera-plus-manage', { body: { action, origin: window.location.origin } });
    if (error || data?.error) throw new Error('failed');
    return data;
  }, []);

  const load = useCallback(async () => {
    setFailed(false);
    try { setStatus(await call('status')); } catch { setFailed(true); }
  }, [call]);

  useEffect(() => {
    let live = true;
    call('status').then((s) => { if (live) setStatus(s); }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [call]);

  const tryAgain = () => toast({ title: t('theraPlus.failed', 'That did not work. Please try again.'), variant: 'destructive' });


  const change = async (action: 'cancel' | 'resume') => {
    setBusy(action);
    try {
      const next = await call(action);
      setStatus(next);
      toast({ title: action === 'cancel' ? t('theraPlus.cancelledToast', 'Thera Plus will end on {{date}}', { date: formatDay(next.periodEnd, i18n.language) }) : t('theraPlus.keptToast', 'Thera Plus will carry on') });
    } catch { tryAgain(); }
    setBusy(null);
    setConfirmCancel(false);
  };

  const openPortal = async () => {
    setBusy('portal');
    try { const { url } = await call('portal'); goToPayment(url); } catch { tryAgain(); setBusy(null); }
  };

  if (!status && !failed) return <div className="flex justify-center py-10"><BrandLoader /></div>;
  if (failed || !status) {
    return (
      <div className="rounded-[22px] border border-card-border bg-card p-5 text-center">
        <p className="text-[14.5px] text-foreground">{t('theraPlus.loadFailed', 'Your plan could not be loaded.')}</p>
        <Button variant="outline" className="mt-3" onClick={() => void load()}>{t('theraPlus.retry', 'Try again')}</Button>
      </div>
    );
  }

  const day = formatDay(status.periodEnd, i18n.language);

  // Thera Plus is no longer offered. Settings only shows this panel to
  // people who still have a subscription, so they can keep or cancel it.
  if (status.plan === 'free') {
    return <p className="text-[15px] text-muted-foreground">{t('theraPlus.none', 'You have no subscription. Everything in Theralink is included.')}</p>;
  }

  return (
    <div className="space-y-3.5">
      <section className="rounded-[22px] bg-forest p-5 text-forest-foreground" aria-labelledby="plan-now">
        <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-forest-foreground/75">{t('theraPlus.yourPlan', 'Your plan')}</p>
        <h3 id="plan-now" className="mt-1 flex items-center gap-2 font-display text-[26px]">
          <MessageCirclePlus className="h-6 w-6" aria-hidden="true" />{t('theraPlus.name', 'Thera Plus')}
        </h3>
        <p className="mt-1 text-[14.5px] text-forest-foreground/85">{t('theraPlus.plusBody', 'Up to 1,000 Thera replies a day.')}</p>
        <p className="mt-4 rounded-[14px] bg-forest-foreground/10 px-4 py-3 text-[14px]">
          {status.cancelling
            ? t('theraPlus.endsOn', 'Ends on {{date}}. You keep Thera Plus until then.', { date: day })
            : t('theraPlus.renewsOn', 'Renews on {{date}} for £4.99.', { date: day })}
        </p>
      </section>

      <ul className="overflow-hidden rounded-[22px] border border-card-border bg-card">
        <li>
          <button type="button" onClick={openPortal} disabled={busy !== null} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest/[0.08] text-forest"><Receipt className="h-[18px] w-[18px]" aria-hidden="true" /></span>
            <span className="flex-1 text-[15px] font-medium text-foreground">{busy === 'portal' ? t('theraPlus.opening', 'Opening…') : t('theraPlus.receipts', 'Receipts and payment card')}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </button>
        </li>
      </ul>

      {status.cancelling ? (
        <Button variant="outline" className="w-full" onClick={() => change('resume')} disabled={busy !== null}>
          {busy === 'resume' ? t('theraPlus.saving', 'Saving…') : t('theraPlus.keep', 'Keep Thera Plus')}
        </Button>
      ) : (
        <div className="text-center">
          <Button variant="ghost" onClick={() => setConfirmCancel(true)} disabled={busy !== null} className="text-[14px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">
            {t('theraPlus.cancel', 'Cancel Thera Plus')}
          </Button>
        </div>
      )}

      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('theraPlus.confirmTitle', 'Cancel Thera Plus?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('theraPlus.confirmBody', 'You keep it until {{date}}. After that you go back to 100 free Thera replies a day. You will not be charged again.', { date: day })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('theraPlus.notNow', 'Keep it')}</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); void change('cancel'); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {busy === 'cancel' ? t('theraPlus.saving', 'Saving…') : t('theraPlus.confirmCancel', 'Yes, cancel')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
