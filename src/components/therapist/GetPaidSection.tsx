import { ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { SessionFeeRow, useSaveSessionFee } from './SessionFeeRow';
import { CardPaymentsCard } from './settings/CardPaymentsCard';
import { useSay } from '@/i18n/plain';

/**
 * Get paid: one card with the two things that let clients pay (the session
 * fee and Stripe card payments), and a folded way to offer free sessions.
 * Saved fee: every client pays it by card before a time is booked.
 */
export function GetPaidSection() {
  const say = useSay();
  const { user } = useAuth();
  const saved = useSavedSessionFee(user?.id);
  const { fee, reload } = saved;
  const { save, saving } = useSaveSessionFee(reload);

  return (
    <section aria-labelledby="get-paid-title" className="space-y-3">
      <div className="px-1">
        <h2 id="get-paid-title" className="font-display text-[22px] leading-tight text-foreground">{say('Get paid')}</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">{say('Clients pay when they book. Money goes to your bank through Stripe.')}</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <SessionFeeRow saved={saved} className="px-4 py-4" />
        <div className="border-t border-border/60 px-4 py-4">
          <CardPaymentsCard variant="row" />
        </div>
      </div>
      {!!fee?.amount && (
        <p className="px-1 text-[12.5px] text-muted-foreground">
          {fee.chargeable === false
            ? say('Ask about fees')
            : say('Clients pay this fee by card when they book.')}
        </p>
      )}

      <Collapsible className="rounded-2xl border border-border/70 bg-card">
        <CollapsibleTrigger className="group flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl">
          {say('Offer free sessions instead')}
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          {fee?.amount !== 0 ? (
            <div className="space-y-3">
              <p className="text-[13.5px] text-muted-foreground">{fee ? say('Remove your fee and clients book your sessions for free. You can add a fee again at any time.') : say('Ask about fees')}</p>
              <Button variant="outline" className="rounded-full" disabled={saving || saved.loading || saved.failed} onClick={() => void save('', fee?.currency ?? 'gbp')}>{say('Make sessions free')}</Button>
            </div>
          ) : (
            <p className="text-[13.5px] text-muted-foreground">{say('Your sessions are free to book now. Set a fee above to charge for them.')}</p>
          )}
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
