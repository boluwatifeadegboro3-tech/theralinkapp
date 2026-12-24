import { useSay } from '@/i18n/plain';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { COPING_PLAN_FIELDS } from './copingPlanFields';

type Plan = Record<string, string | null> & { updated_at: string };

/** Client-side, read-only view of the coping plan their therapist wrote. */
export function CopingPlanCard({ therapistUserId }: { therapistUserId?: string }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    if (!user) return;
    let q = supabase.from('therapist_coping_plans').select('*').eq('client_user_id', user.id);
    if (therapistUserId) q = q.eq('therapist_user_id', therapistUserId);
    q.order('updated_at', { ascending: false }).limit(1).maybeSingle().then(({ data }) => setPlan((data as Plan) ?? null));
  }, [user, therapistUserId]);

  if (!plan) return null;
  const filled = COPING_PLAN_FIELDS.filter((f) => (plan[f.key] ?? '').trim());
  if (!filled.length) return null;

  return (
    <Card id="coping-plan" className="scroll-mt-24">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          {t('copingPlan.clientHeading', 'Your coping plan')}
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          {t('copingPlan.clientNote', 'Written with your therapist. Updated {{date}}.', { date: format(new Date(plan.updated_at), 'MMM d, yyyy') })}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {filled.map((f) => (
          <div key={f.key} className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t(`copingPlan.fields.${f.key}.label`, say(f.label))}</p>
            <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{plan[f.key]}</p>
          </div>
        ))}
        <p className="text-xs text-muted-foreground border-t border-border pt-3">
          {t('copingPlan.emergency', 'If you are in immediate danger, use the Get help page or call your local emergency number.')}
        </p>
      </CardContent>
    </Card>
  );
}
