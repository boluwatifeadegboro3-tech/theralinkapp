import { keepPhoneOrder } from '@/lib/phoneDirection';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Phone, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { hasCrisisPlan, readAnyLocalCrisisPlan, readLocalCrisisPlan, toCrisisPlan, writeLocalCrisisPlan, type CrisisPlan } from '@/lib/crisisPlan';
import { telHref } from '@/lib/crisisDirectory';

const EDIT = '/toolkit?tool=crisis-plan&returnTo=%2Fget-help';

/** Their own crisis plan on the crisis page: opens from this device first, so it works with no internet. */
export function SafetyPlanCard({ userId }: { userId?: string }) {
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
    if (!userId || !checked) return null;
    return (
      <Link to={EDIT} className="mb-8 flex min-h-[60px] items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-[15px] text-foreground hover:bg-muted/40">
        <Shield className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="flex-1">
          <span className="block font-semibold">{t('safetyPlan.makeTitle', 'Make a safety plan')}</span>
          <span className="block text-[13.5px] text-muted-foreground">{t('safetyPlan.makeBody', 'Best done on a calmer day. It will then be here whenever you need it.')}</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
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
    <section aria-labelledby="safety-plan-title" className="mb-8 space-y-4 rounded-3xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="safety-plan-title" className="flex items-center gap-2 font-display text-2xl text-forest"><Shield className="h-5 w-5" aria-hidden="true" />{t('safetyPlan.title', 'My safety plan')}</h2>
        {userId && <Link to={EDIT} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary underline underline-offset-4">{t('safetyPlan.edit', 'Edit')}</Link>}
      </div>
      {people.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-foreground">{t('safetyPlan.people', 'People I can call')}</h3>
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
          <h3 className="mb-1.5 text-sm font-semibold text-foreground">{l.title}</h3>
          <ul className="space-y-1 text-[15px] leading-relaxed text-foreground/85">{l.items.map((x, i) => <li key={i} className="whitespace-pre-line">{x}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}
