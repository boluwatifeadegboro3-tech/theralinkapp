import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import { PlanGoals } from './PlanGoals';

const FIELDS = [
  { key: 'presenting_concerns', label: 'What we are working on', placeholder: 'e.g. Worry that builds in the evenings and broken sleep' },
  { key: 'goals', label: 'Goals', placeholder: 'One per line, in words the client would use' },
  { key: 'approach', label: 'Approach', placeholder: 'e.g. CBT for worry, grounding skills, weekly 50-minute sessions' },
  { key: 'between_sessions', label: 'Between sessions', placeholder: 'e.g. Worry Tree on hard evenings, daily check-in' },
] as const;
type FieldKey = (typeof FIELDS)[number]['key'];
type Plan = Record<FieldKey, string> & { review_date: string; shared_with_client: boolean };
const EMPTY: Plan = { presenting_concerns: '', goals: '', approach: '', between_sessions: '', review_date: '', shared_with_client: false };

/** Personal treatment plan for one client; the client sees it only once shared. */
export function TreatmentPlanEditor({ therapistId, clientId, clientName }: { therapistId: string; clientId: string; clientName: string }) {
  const { toast } = useToast();
  const [plan, setPlan] = useState<Plan>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows loading while this client's plan is fetched from the server
    setLoading(true);
    supabase.from('therapist_treatment_plans')
      .select('presenting_concerns, goals, approach, between_sessions, review_date, shared_with_client')
      .eq('therapist_user_id', therapistId).eq('client_user_id', clientId).maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        setPlan(data ? { ...data, review_date: data.review_date ?? '' } : EMPTY);
        setLoading(false);
      });
    return () => { alive = false; };
  }, [therapistId, clientId]);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from('therapist_treatment_plans').upsert({
      therapist_user_id: therapistId, client_user_id: clientId,
      ...plan, review_date: plan.review_date || null,
    }, { onConflict: 'therapist_user_id,client_user_id' });
    setSaving(false);
    toast(error
      ? { title: "Couldn't save the plan", description: 'Your text is still here. Please try again.', variant: 'destructive' }
      : { title: plan.shared_with_client ? `Plan saved and shared with ${clientName}` : 'Plan saved (private to you)' });
  };

  return (
    <section className="min-w-0 border-b border-border pb-10" aria-labelledby="treatment-plan-heading">
      <div className="mb-6 flex items-start gap-3">
        <span className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><FileText className="h-4 w-4 text-primary" aria-hidden="true" /></span>
        <div className="pt-0.5">
          <h4 id="treatment-plan-heading" className="text-base font-semibold text-foreground">Treatment plan</h4>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{clientName} only sees it when you share it.</p>
        </div>
      </div>
      {loading ? <BrandLoader /> : (
        <div className="space-y-7">
          {/* Goals are tracked in the list below; the old free-text goals box only shows if it already holds text. */}
          {FIELDS.filter((f) => f.key !== 'goals' || plan.goals.trim()).map((f) => (
            <div key={f.key} className="space-y-2">
              <Label htmlFor={`tp-${f.key}`}>{f.label}</Label>
              <Textarea id={`tp-${f.key}`} rows={3} maxLength={4000} value={plan[f.key]} placeholder={f.placeholder}
                onChange={(e) => setPlan({ ...plan, [f.key]: e.target.value })} className="text-sm resize-none" />
            </div>
          ))}
          <div className="border-t border-border pt-7">
            <PlanGoals therapistId={therapistId} clientId={clientId} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tp-review">Next review</Label>
            <Input id="tp-review" type="date" value={plan.review_date} onChange={(e) => setPlan({ ...plan, review_date: e.target.value })} className="h-11 w-48" />
          </div>
          <div className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <Label htmlFor="tp-share" className="text-sm">Share with {clientName}</Label>
            <Switch id="tp-share" checked={plan.shared_with_client} onCheckedChange={(v) => setPlan({ ...plan, shared_with_client: v })} />
          </div>
          <Button onClick={save} disabled={saving} className="h-11 px-6">{saving ? 'Saving…' : 'Save plan'}</Button>
        </div>
      )}
    </section>
  );
}
