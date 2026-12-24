import { useState } from 'react';
import { MessageCircleHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { goToPayment } from '@/lib/goToPayment';
import { useSay } from '@/i18n/plain';

/** Shown after the free 100 Thera replies a day: optional £4.99/month for up to 1,000. */
export function TheraPlusUpgradeCard() {
  const say = useSay();
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const start = async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke('create-thera-plus-checkout', { body: { origin: window.location.origin } });
    setBusy(false);
    if (error || !data?.url) {
      if (data?.already_active) { toast({ title: say('Thera Plus is already on'), description: say('Your higher daily limit is active.') }); return; }
      toast({ title: say('The upgrade could not start'), description: say('Please try again in a moment.'), variant: 'destructive' });
      return;
    }
    goToPayment(data.url);
  };
  return (
    <div role="status" className="mx-auto mb-3 w-full max-w-2xl rounded-2xl border border-card-border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><MessageCircleHeart className="h-4 w-4" aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{say("You've used today's 100 free Thera replies")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{say('Your free replies start again tomorrow. Or get Thera Plus for £4.99 a month for up to 1,000 replies a day. Cancel any time.')}</p>
          <Button className="mt-3" onClick={start} disabled={busy}>{busy ? say('Opening…') : say('Get Thera Plus – £4.99/month')}</Button>
        </div>
      </div>
    </div>
  );
}
