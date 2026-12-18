import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { connectState, type StripeConnectStatus } from '@/lib/stripeConnectStatus';

const DISMISS_KEY = 'theralink:setup-checklist-dismissed';

type Step = { key: string; label: string; hint: string; done: boolean; to?: string; onClick?: () => void; action: string; alt?: { to: string; label: string } };

/**
 * First-run setup for a new practice: the three things a therapist needs
 * before Theralink can run their week (bookable hours, card payments, a
 * client). Ticks itself off from real data and disappears once all three
 * are done, or when dismissed.
 */
export function SetupChecklist({ activeClientCount, onInviteClick }: { activeClientCount: number; onInviteClick: () => void }) {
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
    { key: 'hours', label: 'Set your availability', hint: 'Clients can only book times you have opened.', done: state.hasHours, to: '/therapist?view=profile&section=availability', action: 'Set hours' },
    ...(state.payments === 'unavailable' ? [] : [{ key: 'payments', label: 'Connect Stripe', hint: 'Clients pay when they book, straight to your bank.', done: state.payments === 'ready', to: '/therapist?view=admin&billingTab=getting-paid', action: 'Connect' }]),
    { key: 'invite', label: 'Invite your first client or import your list', hint: 'Free for them. Bring a whole list over from another system in one go.', done: activeClientCount > 0 || state.hasInvite, onClick: onInviteClick, action: 'Invite', alt: { to: '/therapist?view=clients&import=1', label: 'Import list' } },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* still hides for this visit */ }
    setDismissed(true);
  };

  return (
    <section aria-labelledby="setup-heading" className="rounded-[20px] border border-card-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="setup-heading" className="font-display text-xl text-foreground">Set up your practice</h2>
          <p className="mt-1 text-sm text-muted-foreground">{doneCount} of {steps.length} done. About five minutes in all.</p>
        </div>
        <button type="button" onClick={dismiss} aria-label="Hide setup steps" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount}>
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
      </div>
      <ol className="mt-4 divide-y divide-card-border">
        {steps.map((step, i) => (
          <li key={step.key} className="flex flex-wrap items-center gap-3 py-3">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${step.done ? 'bg-primary text-primary-foreground' : 'border border-card-border text-muted-foreground'}`}>
              {step.done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              <span className="sr-only">{step.done ? 'Done' : 'Not done yet'}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-sm font-medium ${step.done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{step.label}</span>
              {!step.done && <span className="block text-xs text-muted-foreground">{step.hint}</span>}
            </span>
            {!step.done && step.alt && (
              <Link to={step.alt.to} className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-card-border px-4 text-xs font-medium text-foreground hover:bg-muted">
                {step.alt.label}
              </Link>
            )}
            {!step.done && (step.to ? (
              <Link to={step.to} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-foreground px-4 text-xs font-medium text-background hover:bg-foreground/90">
                {step.action}<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" onClick={step.onClick} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full bg-foreground px-4 text-xs font-medium text-background hover:bg-foreground/90">
                {step.action}<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}
