import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { PlanGoals } from '@/components/therapist/PlanGoals';
import { useSay } from '@/i18n/plain';

interface SharedPlan { presenting_concerns: string; goals: string; approach: string; between_sessions: string; review_date: string | null; updated_at: string }
const ROWS: { key: keyof SharedPlan; label: string }[] = [
  { key: 'presenting_concerns', label: 'What we are working on' },
  { key: 'goals', label: 'Goals' },
  { key: 'approach', label: 'Approach' },
  { key: 'between_sessions', label: 'Between sessions' },
];

/** The plan a therapist chose to share; read-only for the client. */
export function SharedTreatmentPlanCard({ therapistUserId, clientUserId }: { therapistUserId: string; clientUserId: string }) {
  const say = useSay();
  const [plan, setPlan] = useState<SharedPlan | null>(null);
  useEffect(() => {
    supabase.from('therapist_treatment_plans')
      .select('presenting_concerns, goals, approach, between_sessions, review_date, updated_at')
      .eq('therapist_user_id', therapistUserId).eq('client_user_id', clientUserId).eq('shared_with_client', true).maybeSingle()
      .then(({ data }) => setPlan(data ?? null));
  }, [therapistUserId, clientUserId]);
  if (!plan) return null;
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5" aria-labelledby="shared-plan-heading">
      <h2 id="shared-plan-heading" className="flex items-center gap-2 text-base font-semibold text-foreground">
        <FileText className="h-4 w-4 text-primary" aria-hidden="true" /> {say('Your treatment plan')}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">{say('Shared by your therapist · updated {{date}}', { date: format(new Date(plan.updated_at), 'd MMM yyyy') })}</p>
      <dl className="mt-4 space-y-3">
        {ROWS.filter((r) => String(plan[r.key] ?? '').trim()).map((r) => (
          <div key={r.key}>
            <dt className="text-xs font-medium text-muted-foreground">{say(r.label)}</dt>
            <dd className="mt-0.5 whitespace-pre-line text-sm text-foreground">{plan[r.key]}</dd>
          </div>
        ))}
        {plan.review_date && (
          <div><dt className="text-xs font-medium text-muted-foreground">{say('Next review')}</dt><dd className="mt-0.5 text-sm text-foreground">{format(new Date(plan.review_date), 'MMM d, yyyy')}</dd></div>
        )}
      </dl>
      <div className="mt-4"><PlanGoals therapistId={therapistUserId} clientId={clientUserId} readOnly /></div>
    </section>
  );
}
