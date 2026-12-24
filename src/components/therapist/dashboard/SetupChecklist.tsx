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
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* still hides for this visit */ }
    setDismissed(true);
  };

  const row = 'flex min-h-[52px] w-full items-center gap-3 py-2 text-left';
  return (
    <section aria-labelledby="setup-heading" className="rounded-[20px] border border-card-border bg-card px-5 pb-2 pt-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="setup-heading" className="font-display text-xl text-foreground">{say('Set up your practice')}</h2>
        <span className="flex items-center gap-1">
          <span className="text-[13px] text-muted-foreground">{say('{{doneCount}} of {{number}}', { doneCount, number: steps.length })}</span>
          <button type="button" onClick={dismiss} aria-label={say('Hide setup steps')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={say('Setup progress')} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount}>
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
      </div>
      <ul className="mt-2 divide-y divide-card-border">
        {steps.filter((s) => !s.done).map((step) => {
          const inner = (
            <>
              <span className="h-[22px] w-[22px] shrink-0 rounded-full border-[1.5px] border-border" aria-hidden="true" />
              <span className="min-w-0 flex-1 text-[15px] font-medium text-foreground">{say(step.label)}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </>
          );
          return (
            <li key={step.key}>
              {step.to ? <Link to={step.to} className={row}>{inner}</Link> : <button type="button" onClick={step.onClick} className={row}>{inner}</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
