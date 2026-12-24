import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { CalendarCheck, CalendarX, Clock, CreditCard } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';

interface SlotProposal {
  id: string;
  slot_1: string;
  slot_2: string | null;
  slot_3: string | null;
  duration_minutes: number;
  message: string | null;
  status: string;
  created_at: string;
  therapist_client_id: string;
  session_fee?: number | null;
  fee_currency?: string | null;
}

interface SessionSlotPickerProps {
  therapistClientId: string;
  therapistName: string;
}

export function SessionSlotPicker({ therapistClientId, therapistName }: SessionSlotPickerProps) {
  const say = useSay();
  const { user, userRole } = useAuth();
  // Admin accounts book without paying; the booking rules enforce the same on the server.
  const needsPayment = (p: SlotProposal) => !!p.session_fee && userRole !== 'admin';
  const { t } = useTranslation('therapist');
  const [proposals, setProposals] = useState<SlotProposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState<string | null>(null);

  const fetchProposals = async () => {
    if (!user) return;
    const { data } = await (supabase as any)
      .from('session_slot_proposals')
      .select('*')
      .eq('therapist_client_id', therapistClientId)
      .eq('status', 'pending')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });
    setProposals((data as SlotProposal[]) || []);
    setLoading(false);
  };

  // Back from Stripe: the server confirms the payment, then books the time.
  const [searchParams, setSearchParams] = useSearchParams();
  const bookedParam = searchParams.get('booked');
  useEffect(() => {
    if (!user || !bookedParam) return;
    (async () => {
      // Stripe confirms the booking server-side; check its status a few times.
      let data: any = null; let error: any = null;
      for (let i = 0; i < 8; i++) {
        ({ data, error } = await supabase.functions.invoke('book-paid-session', { body: { action: 'verify', charge_id: bookedParam } }));
        if (error || data?.booked || data?.refunded || !data?.pending) break;
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (error) toast({ title: say("Couldn't confirm your booking yet"), description: say('You have not been charged twice. Reload this page to check again.'), variant: 'destructive' });
      else if (data?.booked) toast({ title: say('Session booked'), description: say('Payment received and your session is confirmed.') });
      else if (data?.refunded) toast({ title: say('That time is no longer available'), description: say('Your payment has been refunded in full.'), variant: 'destructive' });
      else toast({ title: say('Payment not completed'), description: say('Your session is not booked yet.') });
      const next = new URLSearchParams(searchParams);
      next.delete('booked');
      setSearchParams(next, { replace: true });
      fetchProposals();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, bookedParam]);

  const payToBook = async (proposal: SlotProposal, slotIndex: 1 | 2 | 3) => {
    setActioning(proposal.id);
    const { data, error } = await supabase.functions.invoke('book-paid-session', {
      body: { action: 'checkout', proposal_id: proposal.id, slot_index: slotIndex, origin: window.location.origin },
    });
    setActioning(null);
    if (error || !data?.url) {
      let message = 'Please try again.';
      try { const body = await (error as any)?.context?.json?.(); if (typeof body?.error === 'string') message = body.error; } catch { /* keep default */ }
      toast({ title: say("Couldn't start the payment"), description: message, variant: 'destructive' });
      await fetchProposals();
      return;
    }
    window.location.assign(data.url as string);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchProposals();
  }, [therapistClientId, user]);

  const handleAccept = async (proposal: SlotProposal, slotIndex: 1 | 2 | 3) => {
    if (needsPayment(proposal)) return payToBook(proposal, slotIndex);
    setActioning(proposal.id);
    try {
      const { data: sessionId, error } = await supabase.rpc('accept_session_slot_proposal', {
        p_proposal_id: proposal.id,
        p_slot_index: slotIndex,
      });
      if (error) throw error;

      if (sessionId) {
        try {
          await supabase.functions.invoke('sync-video-session-integrations', {
            body: { video_session_id: sessionId, action: 'create' },
          });
        } catch (integrationErr) {
          console.error('Session integration sync failed', integrationErr);
        }
      }

      toast({ title: t('scheduling.slotAccepted') });
      await fetchProposals();
    } catch (err: any) {
      // accept_session_slot_proposal raises one of a handful of
      // machine-readable codes (see 20260913090153_...sql) for cases that
      // are all real and reachable — a stale tab, a second device, or the
      // proposal expiring between fetch and click — rather than one
      // generic failure. Map the ones a client can actually hit to a
      // specific message; anything else (including a genuinely unexpected
      // error) falls back to the generic one.
      const code = err?.message as string | undefined;
      const key: Record<string, string> = {
        proposal_not_found: 'scheduling.acceptErrorNotFound',
        proposal_not_pending: 'scheduling.acceptErrorAlreadyHandled',
        proposal_expired: 'scheduling.acceptErrorExpired',
      };
      toast(code === 'payment_required'
        ? { title: say('This time now needs payment'), description: say('Your therapist has set a session fee. Ask them to send the time again so you can pay and book.'), variant: 'destructive' }
        : { title: t(code && key[code] ? key[code] : 'scheduling.acceptError'), variant: 'destructive' });
      await fetchProposals();
    } finally {
      setActioning(null);
    }
  };

  const handleDecline = async (proposalId: string) => {
    setActioning(proposalId);
    try {
      // Gate on the proposal still being pending and read back which row
      // was actually changed — without this, a stale tab or double-click
      // could flip a proposal the client (or another tab) already accepted
      // back to 'declined', even though the video session it created still
      // exists. Mirrors the same guard SessionRequestsCard.tsx's
      // cancelProposal/respondClientSession use on the therapist side.
      const { data: updated, error } = await (supabase as any)
        .from('session_slot_proposals')
        .update({ status: 'declined' })
        .eq('id', proposalId)
        .eq('status', 'pending')
        .select('id');
      if (error) throw error;
      if (!updated || updated.length === 0) {
        toast({ title: t('scheduling.alreadyHandled'), variant: 'destructive' });
        await fetchProposals();
        return;
      }
      toast({ title: t('scheduling.proposalDeclined') });
      await fetchProposals();
    } catch {
      toast({ title: t('scheduling.declineError'), variant: 'destructive' });
    } finally {
      setActioning(null);
    }
  };

  if (loading || proposals.length === 0) return null;

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3 pt-4 px-4">
        <CardTitle className="text-sm flex items-center gap-2 text-primary">
          <CalendarCheck className="h-4 w-4" />
          {t('scheduling.pendingProposalsTitle')}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {t('scheduling.pendingProposalsDesc', { name: therapistName })}
        </p>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-4">
        {proposals.some(needsPayment) && (
          <p className="text-xs text-muted-foreground">{say("Your session is confirmed once payment goes through. If the time stops being available, you're refunded in full.")}</p>
        )}
        {proposals.map(proposal => {
          const slots: { index: 1 | 2 | 3; time: string }[] = [];
          if (proposal.slot_1) slots.push({ index: 1, time: proposal.slot_1 });
          if (proposal.slot_2) slots.push({ index: 2, time: proposal.slot_2 });
          if (proposal.slot_3) slots.push({ index: 3, time: proposal.slot_3 });

          return (
            <div key={proposal.id} className="space-y-2">
              {proposal.message && (
                <p className="text-xs text-muted-foreground italic border-l-2 border-primary/30 pl-2">
                  {proposal.message}
                </p>
              )}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <Clock className="h-3 w-3" />
                {say('{{duration_minutes}} min', { duration_minutes: proposal.duration_minutes })}
                {needsPayment(proposal) ? (
                  <span className="ml-2 inline-flex items-center gap-1 font-medium text-foreground">
                    <CreditCard className="h-3 w-3" aria-hidden="true" />
                    {new Intl.NumberFormat(undefined, { style: 'currency', currency: (proposal.fee_currency || 'gbp').toUpperCase() }).format(Number(proposal.session_fee))} · {say('pay to confirm')}
                  </span>
                ) : null}
              </div>
              <div className="grid gap-2">
                {slots.map(({ index, time }) => {
                  const date = new Date(time);
                  return (
                    <div key={index} className="flex items-center gap-2 p-2.5 rounded-lg bg-background border border-border/60">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">
                          {format(date, 'EEEE, MMM d, yyyy')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(date, 'h:mm a')}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="h-7 text-xs gap-1"
                        disabled={actioning === proposal.id}
                        onClick={() => handleAccept(proposal, index)}
                      >
                        {needsPayment(proposal) ? <CreditCard className="h-3 w-3" /> : <CalendarCheck className="h-3 w-3" />}
                        {needsPayment(proposal) ? say('Pay & book') : t('scheduling.acceptSlot')}
                      </Button>
                    </div>
                  );
                })}
              </div>
              {needsPayment(proposal) ? (
                <p className="text-xs text-muted-foreground">
                  {t('scheduling.cancellationPolicy', { defaultValue: 'Free cancellation up to 24 hours before. Later cancellations or missed sessions are not refunded. If your therapist cancels, you get a full refund.' })}
                </p>
              ) : null}
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs gap-1 text-muted-foreground hover:text-destructive w-full"
                disabled={actioning === proposal.id}
                onClick={() => handleDecline(proposal.id)}
              >
                <CalendarX className="h-3 w-3" />
                {t('scheduling.declineAll')}
              </Button>
              <p className="text-[10px] text-muted-foreground text-center">
                {t('scheduling.proposedOn')} {format(new Date(proposal.created_at), 'MMM d')}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
