import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, CreditCard, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { readFunctionError } from '@/lib/functionError';
import { useSearchParams } from 'react-router-dom';
import { connectState, type StripeConnectStatus } from '@/lib/stripeConnectStatus';
import { goToPayment, isFramed } from '@/lib/goToPayment';
import { useSay } from '@/i18n/plain';

type Status = StripeConnectStatus;

/**
 * Therapist links their own Stripe account once; clients' card payments for
 * logged session charges then go straight to them.
 */
export function CardPaymentsCard({ variant = 'default' }: { variant?: 'default' | 'row' } = {}) {
  const say = useSay();
  const { toast } = useToast();
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [notEnabled, setNotEnabled] = useState(false);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const refreshing = useRef(false);
  const lastCheck = useRef(0);
  const paymentReturn = searchParams.get('payments');

  const refresh = useCallback(async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    lastCheck.current = Date.now();
    setChecking(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-connect-account', { body: { action: 'status' } });
      setFetchFailed(Boolean(error || !data));
      if (!error && data) { setStatus(data as Status); setNotEnabled(false); }
    } catch { setFetchFailed(true); }
    finally { refreshing.current = false; setChecking(false); }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call
    void refresh();
    const onFocus = () => { if (Date.now() - lastCheck.current >= 15000) void refresh(); };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh, paymentReturn]);

  useEffect(() => {
    if (!paymentReturn || checking || !status || fetchFailed) return;
    const next = new URLSearchParams(searchParams);
    next.delete('payments');
    setSearchParams(next, { replace: true });
  }, [paymentReturn, checking, status, fetchFailed, searchParams, setSearchParams]);

  const open = async (action: 'onboard' | 'dashboard') => {
    setBusy(true);
    // Setting up payments stays in this tab, so Stripe returns to the same signed-in screen.
    // Inside a frame (where Stripe cannot load) and for the Stripe dashboard, a new tab opens
    // during the click so popup blockers allow it.
    const sameTab = action === 'onboard' && !isFramed();
    const tab = sameTab ? null : window.open('', '_blank');
    let result;
    try { result = await supabase.functions.invoke('stripe-connect-account', {
      body: { action, origin: window.location.origin, returnTo: `${window.location.pathname}${window.location.search}` },
    }); } catch {
      tab?.close(); setBusy(false);
      toast({ title: say("Couldn't open Stripe"), description: say('Please check your connection and try again.'), variant: 'destructive' });
      return;
    }
    const { data, error } = result;
    setBusy(false);
    if (error || !data?.url) {
      tab?.close();
      // Read the function's own explanation so the therapist sees the real reason.
      const body = await readFunctionError(error, data);
      if (body?.code === 'connect_not_enabled') {
        setNotEnabled(true);
        return;
      }
      toast({
        title: say("Couldn't open Stripe"),
        description: typeof body?.error === 'string' ? body.error : say('Please try again.'),
        variant: 'destructive',
      });
      return;
    }
    if (sameTab) {
      window.location.assign(data.url as string);
    } else if (tab && !tab.closed) {
      tab.opener = null;
      tab.location.href = data.url as string;
    } else {
      goToPayment(data.url as string);
    }
  };

  const state = status ? connectState(status) : null;
  const ineligible = state === 'ineligible';
  const ready = state === 'ready';
  const started = state === 'action-needed' || state === 'reviewing';
  const row = variant === 'row';

  return (
    <div className={row ? 'flex items-start gap-3' : 'flex flex-col sm:flex-row sm:items-center justify-between gap-4'}>
      <div className={row ? 'flex min-w-0 flex-1 items-start gap-3' : 'flex items-start gap-3 min-w-0'}>
        {row ? (
          <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${ready ? 'bg-forest text-forest-foreground' : 'bg-sage-pale text-forest'}`}>
            {ready ? <Check className="h-4 w-4" /> : <CreditCard className="h-4 w-4" />}
          </span>
        ) : (
          <CreditCard className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
        )}
        <div className="min-w-0">
          {row ? (
            <h3 className="text-[15px] font-semibold text-foreground">{say('Card payments')}</h3>
          ) : (
            <p className="text-sm font-medium text-foreground flex items-center gap-2">
              {say('Card payments')}
              {ready && <Badge variant="secondary" className="text-[10px]">{say('Ready')}</Badge>}
            </p>
          )}
          <p className={row ? 'text-[13px] text-muted-foreground' : 'text-xs text-muted-foreground'}>
            {fetchFailed ? say("We couldn't check Stripe. Your previous setup hasn't been changed.")
              : notEnabled
              ? say("Card payments aren't switched on for Theralink yet. Stripe Connect needs to be turned on in the Theralink Stripe account first.")
              : ineligible
              ? say('Only approved therapist accounts can link Stripe. Sign in with your therapist account to set this up.')
              : ready
              ? (row ? say('Ready · money goes to your Stripe account') : say('Clients can pay the sessions you log by card. Money goes straight to your Stripe account.'))
              : state === 'reviewing'
                ? say('Stripe is reviewing your information. Card payments are not ready yet.')
              : started
                ? say('Finish your Stripe setup so clients can pay you by card.')
                : row ? say('Connect Stripe to take cards') : say('Link your Stripe account so clients can pay the sessions you log by card, straight to you.')}
          </p>
          {status?.requirements && status.requirements.length > 0 && <ul className="mt-2 text-xs text-muted-foreground list-disc pl-4 space-y-1">{status.requirements.map(item => <li key={item}>{item}</li>)}</ul>}
          {ready && status?.payouts_enabled === false && <p className="mt-2 text-xs text-muted-foreground">{say('Card payments are enabled, but Stripe still needs information before paying out to your bank.')}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
      {(!row || started || fetchFailed) && <Button variant="ghost" size="icon" className={row ? 'h-9 w-9 rounded-full' : undefined} onClick={() => { void refresh(); }} disabled={checking} aria-label={say('Refresh payment status')} title={say('Refresh payment status')}><RefreshCw className="h-4 w-4" /></Button>}
      {status === null && !fetchFailed ? (
        <BrandLoader className="h-4 w-4" />
      ) : fetchFailed && status === null ? <Button variant="outline" onClick={() => { void refresh(); }}>{say('Retry')}</Button> : ineligible ? null : ready ? (
        <Button variant={row ? 'ghost' : 'outline'} size="sm" className={row ? 'rounded-full font-semibold' : undefined} onClick={() => open('dashboard')} disabled={busy}>{say('Open Stripe')}</Button>
      ) : (
        <Button size="sm" className={row ? 'rounded-full font-semibold' : undefined} onClick={() => open('onboard')} disabled={busy}>
          {busy ? <BrandLoader className="h-3.5 w-3.5" /> : started ? say('Finish setup') : say('Set up')}
        </Button>
      )}
      </div>
    </div>
  );
}
