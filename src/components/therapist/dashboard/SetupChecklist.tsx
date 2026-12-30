import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { connectState, type StripeConnectStatus } from '@/lib/stripeConnectStatus';
import { useSay } from '@/i18n/plain';

const DISMISS_KEY = 'theralink:setup-checklist-dismissed';

type Step = { key: string; label: string; hint: string; done: boolean; to?: string; onClick?: () => void; action: string };

/**
 * First-run setup for a new practice: the three things a therapist needs
 * before Theralink can run their week (bookable hours, card payments, a
 * client). Ticks itself off from real data and disappears once all three
 * are done, or when dismissed.
 */
export function SetupChecklist({ activeClientCount, onInviteClick }: { activeClientCount: number; onInviteClick: () => void }) {
  const say = useSay();
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
  });
  const [state, setState] = useState<{ hasHours: boolean; payments: 'ready' | 'not-ready' | 'unavailable'; hasInvite: boolean } | null>(null);

  useEffect(() => {
    if (!user || dismissed) return;
    let cancelled = false;
    (async () => {
      // Each check fails quietly: a missing answer just leaves that step unticked.
      const safe = async <T,>(run: () => PromiseLike<T>, fallback: T): Promise<T> => { try { return await run(); } catch { return fallback; } };
      const [slots, invites, stripe] = await Promise.all([
        safe(() => (supabase as any).from('therapist_availability_slots').select('id', { count: 'exact', head: true }).eq('therapist_id', user.id), { count: 0 }),
        safe(() => supabase.from('client_invitations').select('id', { count: 'exact', head: true }).eq('therapist_user_id', user.id), { count: 0 } as never),
        safe(() => supabase.functions.invoke('stripe-connect-account', { body: { action: 'status' } }), { data: null } as never),
      ]);
      if (cancelled) return;
      const status = (stripe as { data: StripeConnectStatus | null } | null)?.data ?? null;
      const stripeState = status ? connectState(status) : null;
      setState({
        hasHours: (slots.count ?? 0) > 0,
        payments: stripeState === 'ready' ? 'ready' : stripeState === 'ineligible' ? 'unavailable' : 'not-ready',
        hasInvite: (invites.count ?? 0) > 0,
      });
    })();
    return () => { cancelled = true; };
  }, [user, dismissed]);

  if (dismissed || !state) return null;

  const steps: Step[] = [
    { key: 'hours', label: 'Set your hours', hint: '', done: state.hasHours, to: '/therapist?view=profile&section=availability', action: 'Set hours' },
    ...(state.payments === 'unavailable' ? [] : [{ key: 'payments', label: 'Connect Stripe', hint: '', done: state.payments === 'ready', to: '/therapist?view=admin&billingTab=getting-paid', action: 'Connect' }]),
    { key: 'invite', label: 'Add your first client', hint: '', done: activeClientCount > 0 || state.hasInvite, onClick: onInviteClick, action: 'Invite' },
  ];
  if (steps.every((s) => s.done)) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* still hides for this visit */ }
    setDismissed(true);
  };

  // One line for the next thing left to do; the one after shows once it is done.
  const next = steps.find((s) => !s.done)!;
  const row = 'flex min-h-[64px] min-w-0 flex-1 items-center gap-3 py-3 ps-5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring';
  const inner = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-foreground">{say(next.label)}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{say('Set up your practice')}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
    </>
  );
  return (
    <div className="flex items-center overflow-hidden rounded-[20px] border border-card-border bg-card">
      {next.to ? <Link to={next.to} className={row}>{inner}</Link> : <button type="button" onClick={next.onClick} className={row}>{inner}</button>}
      <button type="button" onClick={dismiss} aria-label={say('Hide setup steps')} className="mx-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
