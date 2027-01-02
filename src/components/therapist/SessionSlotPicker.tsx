import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { ChevronDown } from 'lucide-react';
import { tooSoonToRefund } from '@/lib/openTimes';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { sessionBookingAllowed } from '@/lib/sessionFee';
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
}

export function SessionSlotPicker({ therapistClientId }: SessionSlotPickerProps) {
  const say = useSay();
  const { user, userRole } = useAuth();
  // Admin accounts book without paying; the booking rules enforce the same on the server.
  const [owner, setOwner] = useState<{ of: string; id: string | null } | null>(null);
  useEffect(() => {
    let active = true;
    void supabase.from('therapist_clients').select('therapist_user_id').eq('id', therapistClientId).maybeSingle().then(({ data, error }) => { if (active && !error) setOwner({ of: therapistClientId, id: data?.therapist_user_id ?? null }); });
    return () => { active = false; };
  }, [therapistClientId]);
  const therapistId = owner?.of === therapistClientId ? owner.id : null;
  const saved = useSavedSessionFee(therapistId);
  const feeKnown = !!therapistId && !saved.loading && !saved.failed;
  const canBook = feeKnown && sessionBookingAllowed(saved.fee);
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
    <section aria-labelledby="offered-times" className="rounded-[22px] border border-forest/40 bg-card p-5">
      <h2 id="offered-times" className="font-display text-[22px] leading-tight text-foreground">{t('scheduling.pendingProposalsTitle')}</h2>
      {proposals.map((proposal, n) => {
        const pays = needsPayment(proposal);
        const slots = ([[1, proposal.slot_1], [2, proposal.slot_2], [3, proposal.slot_3]] as const).filter(([, time]) => !!time);
        return (
          <div key={proposal.id} className={n > 0 ? 'mt-5 border-t border-border pt-4' : 'mt-1'}>
            <p className="text-[15px] text-muted-foreground">
              {say('{{duration_minutes}} min', { duration_minutes: proposal.duration_minutes })}
              {pays && <> · {new Intl.NumberFormat(undefined, { style: 'currency', currency: (proposal.fee_currency || 'gbp').toUpperCase() }).format(Number(proposal.session_fee))}</>}
            </p>
            {proposal.message && <p className="mt-3 break-words text-[15px] leading-relaxed text-foreground">{proposal.message}</p>}
            <ul className="mt-2 divide-y divide-border">
              {slots.map(([index, time]) => {
                const when = format(new Date(time as string), 'EEE d MMM, HH:mm');
                const act = feeKnown && !canBook ? say('Ask about fees') : pays ? say('Pay & book') : t('scheduling.acceptSlot');
                return (
                  <li key={index} className="flex items-center justify-between gap-3 py-3">
                    <span className="min-w-0 text-[16px] font-semibold text-foreground">{when}</span>
                    <Button className="h-11 shrink-0 rounded-full px-5" aria-label={`${act}: ${when}`} disabled={!canBook || actioning === proposal.id} onClick={() => handleAccept(proposal, index)}>{act}</Button>
                  </li>
                );
              })}
            </ul>
            {pays && slots.some(([, time]) => tooSoonToRefund(new Date(time as string))) && (
              <p className="mt-1 text-[14px] leading-relaxed text-foreground">{say("A time less than 24 hours away can't be refunded if you cancel.")}</p>
            )}
            {pays && (
              <details className="group mt-1 border-t border-border">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-[15px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {say('Free to cancel until 24 hours before')}
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-2 text-[14px] leading-relaxed text-muted-foreground">
                  {say("Your session is confirmed once payment goes through. If the time stops being available, you're refunded in full.")}{' '}
                  {t('scheduling.cancellationPolicy', { defaultValue: 'Free cancellation up to 24 hours before. Later cancellations or missed sessions are not refunded. If your therapist cancels, you get a full refund.' })}
                </p>
              </details>
            )}
            <Button variant="ghost" className="mt-1 h-11 w-full text-[15px] text-muted-foreground" disabled={actioning === proposal.id} onClick={() => handleDecline(proposal.id)}>{t('scheduling.declineAll')}</Button>
          </div>
        );
      })}
    </section>
  );
}
