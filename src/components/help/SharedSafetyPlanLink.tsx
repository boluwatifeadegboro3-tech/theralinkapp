import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Shield } from 'lucide-react';
import { hasPlan, toPlanValues } from '@/components/coping/safetyPlan';
import { useSafetySteps } from '@/hooks/useSafetySteps';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';

/** In a hard moment people open Get help, so the plan made with their therapist is one tap away here. */
export function SharedSafetyPlanLink({ userId }: { userId?: string }) {
  const say = useSay();
  const on = useSafetySteps();
  const [made, setMade] = useState(false);
  useEffect(() => {
    if (!on || !userId) return;
    let active = true;
    (async () => {
      const [plans, active_] = await Promise.all([
        supabase.from('therapist_coping_plans').select('*').eq('client_user_id', userId),
        supabase.from('therapist_clients').select('therapist_user_id').eq('client_user_id', userId).eq('status', 'active'),
      ]);
      const current = new Set((active_.data ?? []).map((c) => c.therapist_user_id));
      if (active) setMade((plans.data ?? []).some((p) => current.has(p.therapist_user_id) && hasPlan(toPlanValues(p))));
    })().catch(() => undefined);
    return () => { active = false; };
  }, [on, userId]);
  if (!made) return null;
  return (
    <Link to="/my-therapist?tab=care&plan=safety" className="mb-4 flex min-h-[60px] items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 text-foreground hover:bg-muted/40">
      <Shield className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <span className="flex-1 text-[15px] font-semibold">{say('The safety plan you made with your therapist')}</span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
    </Link>
  );
}
