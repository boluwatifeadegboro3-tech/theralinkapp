import { useCallback, useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { readFunctionError } from '@/lib/functionError';

type Status = { eligible?: boolean; connected: boolean; charges_enabled: boolean; details_submitted: boolean };

/**
 * Therapist links their own Stripe account once; clients' card payments for
 * logged session charges then go straight to them.
 */
export function CardPaymentsCard() {
  const { toast } = useToast();
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [notEnabled, setNotEnabled] = useState(false);

  const refresh = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke('stripe-connect-account', { body: { action: 'status' } });
    if (!error && data) setStatus(data as Status);
    else setStatus({ connected: false, charges_enabled: false, details_submitted: false });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call
    refresh();
  }, [refresh]);

  const open = async (action: 'onboard' | 'dashboard') => {
    setBusy(true);
    // Open the tab during the click so popup blockers allow it; Stripe can't load inside frames.
    const tab = window.open('', '_blank');
    const { data, error } = await supabase.functions.invoke('stripe-connect-account', {
      body: { action, origin: window.location.origin },
    });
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
        title: "Couldn't open Stripe",
        description: typeof body?.error === 'string' ? body.error : 'Please try again.',
        variant: 'destructive',
      });
      return;
    }
    if (tab && !tab.closed) {
      tab.opener = null;
      tab.location.href = data.url as string;
    } else {
      window.location.href = data.url as string;
    }
  };

  const ineligible = status?.eligible === false;
  const ready = status?.charges_enabled;
  const started = status?.connected && !ready;

  return (
    <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
      <div className="flex items-start gap-3 min-w-0">
        <CreditCard className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground flex items-center gap-2">
            Card payments
            {ready && <Badge variant="secondary" className="text-[10px]">Ready</Badge>}
          </p>
          <p className="text-xs text-muted-foreground">
            {notEnabled
              ? "Card payments aren't switched on for Theralink yet. Stripe Connect needs to be turned on in the Theralink Stripe account first."
              : ineligible
              ? 'Only approved therapist accounts can link Stripe. Sign in with your therapist account to set this up.'
              : ready
              ? 'Clients can pay the sessions you log by card. Money goes straight to your Stripe account.'
              : started
                ? 'Finish your Stripe setup so clients can pay you by card.'
                : 'Link your Stripe account so clients can pay the sessions you log by card, straight to you.'}
          </p>
        </div>
      </div>
      {status === null ? (
        <BrandLoader className="h-4 w-4" />
      ) : ineligible ? null : ready ? (
        <Button variant="outline" size="sm" onClick={() => open('dashboard')} disabled={busy}>Open Stripe</Button>
      ) : (
        <Button size="sm" onClick={() => open('onboard')} disabled={busy}>
          {busy ? <BrandLoader className="h-3.5 w-3.5" /> : started ? 'Finish setup' : 'Set up'}
        </Button>
      )}
    </div>
  );
}
