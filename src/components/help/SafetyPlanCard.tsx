import { keepPhoneOrder } from '@/lib/phoneDirection';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronRight, Phone, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { hasCrisisPlan, readAnyLocalCrisisPlan, readLocalCrisisPlan, toCrisisPlan, writeLocalCrisisPlan, type CrisisPlan } from '@/lib/crisisPlan';
import { telHref } from '@/lib/crisisDirectory';

const EDIT = '/toolkit?tool=crisis-plan&returnTo=%2Fget-help';

/**
 * Their own crisis plan on the crisis page: opens from this device first, so it works with no internet.
 * A plan they made sits above the helplines, folded to one line so the numbers stay in reach.
 * The invitation to make one comes after them.
 */
export function SafetyPlanCard({ userId, children }: { userId?: string; children: ReactNode }) {
  const { t } = useTranslation('help');
  const [plan, setPlan] = useState<CrisisPlan | null>(() => (userId ? readLocalCrisisPlan(userId)?.plan ?? null : readAnyLocalCrisisPlan()));
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const local = readLocalCrisisPlan(userId);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading this device's copy, an external store, once the account is known
    if (local) setPlan(local.plan);
    if (local?.pending) return;
    (async () => {
      const { data, error } = await supabase.from('user_tool_entries').select('entry_data')
        .eq('user_id', userId).eq('tool_type', 'crisis_coping_plan').order('created_at', { ascending: false }).limit(1);
      if (cancelled || error) return;
      setChecked(true);
      if (data?.[0]?.entry_data) {
        const saved = toCrisisPlan(data[0].entry_data);
        writeLocalCrisisPlan(userId, saved, false);
        setPlan(saved);
      }
    })();
    return () => { cancelled = true; };
  }, [userId]);

  if (!hasCrisisPlan(plan)) {
    return (
      <>
      {children}
      {userId && checked && <Link to={EDIT} className="mb-8 flex min-h-[60px] items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-[15px] text-foreground hover:bg-muted/40">
        <Shield className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="flex-1">
          <span className="block font-semibold">{t('safetyPlan.makeTitle', 'Make a safety plan')}</span>
          <span className="block text-[14px] text-muted-foreground">{t('safetyPlan.makeBody', 'Best done on a calmer day. It will then be here whenever you need it.')}</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
      </Link>}
      </>
    );
  }

  const people = [...plan.supportContacts, ...plan.professionals];
  const lists = [
    { title: t('safetyPlan.helps', 'What helps me'), items: plan.internalCopingStrategies },
    { title: t('safetyPlan.around', 'People and places to be around'), items: [...plan.distractionPeople, ...plan.distractionPlaces] },
    { title: t('safetyPlan.safer', 'Keeping my space safer'), items: plan.environmentSafety.trim() ? [plan.environmentSafety] : [] },
    { title: t('safetyPlan.reasons', 'What matters to me'), items: plan.reasonsForLiving.trim() ? [plan.reasonsForLiving] : [] },
  ].filter((l) => l.items.length);

  return (
    <>
    <details className="group mb-4 rounded-2xl border border-border bg-card">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-4 text-[16px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <Shield className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="flex-1">{t('safetyPlan.title', 'My safety plan')}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-4 px-5 pb-5">
      {people.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-foreground">{t('safetyPlan.people', 'People I can call')}</h2>
          <ul className="space-y-2">
            {people.map((c, i) => (
              <li key={`${c.name}-${i}`}>
                {/\d/.test(c.phone) ? (
                  <a href={telHref(c.phone)} className="flex min-h-[52px] items-center gap-3 rounded-2xl bg-forest px-4 py-2.5 text-forest-foreground">
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1 font-semibold">{t('safetyPlan.call', 'Call {{name}}', { name: c.name })}</span>
                    <span className="text-sm">{keepPhoneOrder(c.phone)}</span>
                  </a>
                ) : <span className="block rounded-2xl bg-muted/50 px-4 py-3 text-[15px]">{c.name}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {lists.map((l) => (
        <div key={l.title}>
          <h2 className="mb-1.5 text-sm font-semibold text-foreground">{l.title}</h2>
          <ul className="space-y-1 text-[15px] leading-relaxed text-foreground/85">{l.items.map((x, i) => <li key={i} className="whitespace-pre-line">{x}</li>)}</ul>
        </div>
      ))}
      {userId && <Link to={EDIT} className="inline-flex min-h-11 items-center text-[15px] font-semibold text-primary underline underline-offset-4">{t('safetyPlan.edit', 'Edit')}</Link>}
      </div>
    </details>
    {children}
    </>
  );
}
