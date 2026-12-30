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
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';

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
export function TreatmentPlanEditor({ therapistId, clientId, clientName, onDirtyChange }: { therapistId: string; clientId: string; clientName: string; /** Says whether the plan was changed and not saved, so leaving can ask first. */ onDirtyChange?: (dirty: boolean) => void }) {
  const say = useSay();
  const { toast } = useToast();
  const [plan, setPlan] = useState<Plan>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // A first plan can start from the client's own intake answers, word for word.
  const [intakeDraft, setIntakeDraft] = useState<{ concerns: string; goals: string } | null>(null);

  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows loading while this client's plan is fetched from the server
    setLoading(true);
    supabase.from('therapist_treatment_plans')
      .select('presenting_concerns, goals, approach, between_sessions, review_date, shared_with_client')
      .eq('therapist_user_id', therapistId).eq('client_user_id', clientId).maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return;
        // An empty plan here could be saved over the real one.
        setLoadFailed(!!error);
        if (error) { setLoading(false); return; }
        setPlan(data ? { ...data, review_date: data.review_date ?? '' } : EMPTY);
        setLoading(false);
        if (data) { setIntakeDraft(null); return; }
        supabase.from('client_intake_forms')
          .select('presenting_concerns, goals_for_therapy')
          .eq('client_user_id', clientId).eq('therapist_user_id', therapistId)
          .order('submitted_at', { ascending: false }).limit(1).maybeSingle()
          .then(({ data: intake }) => {
            if (!alive) return;
            const concerns = (intake?.presenting_concerns ?? '').trim();
            const goals = (intake?.goals_for_therapy ?? '').trim();
            setIntakeDraft(concerns || goals ? { concerns, goals } : null);
          }, () => {});
      });
    return () => { alive = false; };
  }, [therapistId, clientId, attempt, setLoadFailed]);

  const edit = (next: Plan) => { setPlan(next); onDirtyChange?.(true); };

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from('therapist_treatment_plans').upsert({
      therapist_user_id: therapistId, client_user_id: clientId,
      ...plan, review_date: plan.review_date || null,
    }, { onConflict: 'therapist_user_id,client_user_id' });
    setSaving(false);
    if (!error) onDirtyChange?.(false);
    toast(error
      ? { title: say("Couldn't save the plan"), description: say('Your text is still here. Please try again.'), variant: 'destructive' }
      : { title: plan.shared_with_client ? say('Plan saved and shared with {{clientName}}', { clientName }) : say('Plan saved (private to you)') });
  };

  return (
    <section className="min-w-0 border-b border-border pb-10" aria-labelledby="treatment-plan-heading">
      <div className="mb-6 flex items-start gap-3">
        <span className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><FileText className="h-4 w-4 text-primary" aria-hidden="true" /></span>
        <div className="pt-0.5">
          <h4 id="treatment-plan-heading" className="text-base font-semibold text-foreground">{say('Treatment plan')}</h4>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{say('{{clientName}} only sees it when you share it.', { clientName })}</p>
        </div>
      </div>
      {loading ? <BrandLoader /> : loadFailed ? <LoadFailed onRetry={retry} /> : (
        <div className="space-y-7">
          {intakeDraft && (
            <div className="rounded-[20px] border border-card-border bg-card p-5" role="region" aria-labelledby="tp-intake-title">
              <div className="flex items-center justify-between gap-3">
                <h5 id="tp-intake-title" className="text-[15px] font-semibold text-foreground">{say('Start from their intake?')}</h5>
                <span className="rounded-full bg-sage-pale px-2.5 py-0.5 text-[11.5px] font-bold text-forest">{say('Draft')}</span>
              </div>
              {intakeDraft.concerns && (<>
                <p className="mt-3 text-[12.5px] text-muted-foreground">{say('What we are working on')}</p>
                <p className="mt-1 rounded-xl bg-muted/60 px-3 py-2.5 text-[14px] leading-relaxed text-foreground">{intakeDraft.concerns}</p>
              </>)}
              {intakeDraft.goals && (<>
                <p className="mt-3 text-[12.5px] text-muted-foreground">{say('Their goals, in their words')}</p>
                <p className="mt-1 rounded-xl bg-muted/60 px-3 py-2.5 text-[14px] leading-relaxed text-foreground">{intakeDraft.goals}</p>
              </>)}
              <p className="mt-3 text-[12.5px] text-muted-foreground">{say("Taken only from {{clientName}}'s intake answers. Nothing is saved until you edit and save it.", { clientName })}</p>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <Button variant="outline" className="h-10 rounded-full" onClick={() => setIntakeDraft(null)}>{say('Start blank')}</Button>
                <Button className="h-10 rounded-full" onClick={() => { edit({ ...plan, presenting_concerns: intakeDraft.concerns, goals: intakeDraft.goals }); setIntakeDraft(null); }}>{say('Use and edit')}</Button>
              </div>
            </div>
          )}
          {/* Goals are tracked in the list below; the old free-text goals box only shows if it already holds text. */}
          {FIELDS.filter((f) => f.key !== 'goals' || plan.goals.trim()).map((f) => (
            <div key={f.key} className="space-y-2">
              <Label htmlFor={`tp-${f.key}`}>{say(f.label)}</Label>
              <Textarea id={`tp-${f.key}`} rows={3} maxLength={4000} value={plan[f.key]} placeholder={say(f.placeholder)}
                onChange={(e) => edit({ ...plan, [f.key]: e.target.value })} className="text-sm resize-none" />
            </div>
          ))}
          <div className="border-t border-border pt-7">
            <PlanGoals therapistId={therapistId} clientId={clientId} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tp-review">{say('Next review')}</Label>
            <Input id="tp-review" type="date" value={plan.review_date} onChange={(e) => edit({ ...plan, review_date: e.target.value })} className="h-11 w-48" />
          </div>
          <div className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border px-4 py-3">
            <Label htmlFor="tp-share" className="text-sm">{say('Share with {{clientName}}', { clientName })}</Label>
            <Switch id="tp-share" checked={plan.shared_with_client} onCheckedChange={(v) => edit({ ...plan, shared_with_client: v })} />
          </div>
          <Button onClick={save} disabled={saving} className="h-11 px-6">{saving ? say('Saving…') : say('Save plan')}</Button>
        </div>
      )}
    </section>
  );
}
