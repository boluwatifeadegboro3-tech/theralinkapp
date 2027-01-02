import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import { PlanGoals } from './PlanGoals';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { format } from '@/lib/dateFormat';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { useSay } from '@/i18n/plain';

const FIELDS = [
  { key: 'presenting_concerns', label: 'What we are working on', placeholder: 'e.g. Worry that builds in the evenings and broken sleep' },
  { key: 'goals', label: 'Goals', placeholder: 'One per line, in words the client would use' },
  { key: 'approach', label: 'Approach', placeholder: 'e.g. CBT for worry, grounding skills, weekly 50-minute sessions' },
  { key: 'between_sessions', label: 'Between sessions', placeholder: 'e.g. Worry Tree on hard evenings, daily check-in' },
] as const;
type FieldKey = (typeof FIELDS)[number]['key'];
type RowKey = FieldKey | 'review_date';
type Plan = Record<RowKey, string> & { shared_with_client: boolean };
const EMPTY: Plan = { presenting_concerns: '', goals: '', approach: '', between_sessions: '', review_date: '', shared_with_client: false };

const dayOf = (date: string) => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d); };

/**
 * Personal treatment plan for one client, read first: each part shows its words
 * and opens to be written on its own. The client sees it only once shared.
 */
export function TreatmentPlanEditor({ therapistId, clientId, clientName, onDirtyChange }: { therapistId: string; clientId: string; clientName: string; /** Says whether the plan was changed and not saved, so leaving can ask first. */ onDirtyChange?: (dirty: boolean) => void }) {
  const say = useSay();
  const { toast } = useToast();
  const [plan, setPlan] = useState<Plan>(EMPTY);
  const [loading, setLoading] = useState(true);
  // Parts open for writing, each with its own words until saved.
  const [drafts, setDrafts] = useState<Partial<Record<RowKey, string>>>({});
  const [saving, setSaving] = useState<RowKey | 'share' | null>(null);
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

  const dirty = (Object.keys(drafts) as RowKey[]).some((k) => drafts[k] !== plan[k]);
  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);

  const write = (key: RowKey, value: string) => setDrafts((d) => ({ ...d, [key]: value }));
  const close = (key: RowKey) => setDrafts((d) => { const next = { ...d }; delete next[key]; return next; });

  /** Sends only what changed, so saving one part never touches another. */
  const store = async (patch: Partial<Record<RowKey, string | null>> & { shared_with_client?: boolean }) => {
    const { error } = await supabase.from('therapist_treatment_plans')
      .upsert({ therapist_user_id: therapistId, client_user_id: clientId, ...patch }, { onConflict: 'therapist_user_id,client_user_id' });
    return !error;
  };

  const save = async (key: RowKey) => {
    const value = (drafts[key] ?? '').trim();
    setSaving(key);
    const ok = await store({ [key]: key === 'review_date' ? value || null : value });
    setSaving(null);
    if (!ok) { notifySaveFailed(); return; }
    setPlan((p) => ({ ...p, [key]: value }));
    close(key);
    toast({ title: say('Saved') });
  };

  const share = async (on: boolean) => {
    setSaving('share');
    setPlan((p) => ({ ...p, shared_with_client: on }));
    const ok = await store({ shared_with_client: on });
    setSaving(null);
    if (ok) return;
    setPlan((p) => ({ ...p, shared_with_client: !on }));
    notifyChangeFailed();
  };

  const rows: { key: RowKey; label: string; placeholder?: string }[] = [
    // Goals are tracked in the list below; the old free-text goals only show if there are any.
    ...FIELDS.filter((f) => f.key !== 'goals' || plan.goals.trim() || drafts.goals !== undefined),
    { key: 'review_date', label: 'Next review' },
  ];

  return (
    <section className="min-w-0 space-y-7 pb-4" aria-labelledby="treatment-plan-heading">
      <h2 id="treatment-plan-heading" className="px-1 font-display text-[26px] leading-tight text-foreground">{say('Treatment plan')}</h2>
      {loading ? <BrandLoader /> : loadFailed ? <LoadFailed onRetry={retry} /> : (
        <>
          {intakeDraft && (
            <div className="rounded-[20px] bg-sage-pale p-5" role="region" aria-labelledby="tp-intake-title">
              <h3 id="tp-intake-title" className="font-sans text-[16px] font-semibold text-forest">{say('Start from their intake?')}</h3>
              {[{ label: 'What we are working on', text: intakeDraft.concerns }, { label: 'Their goals, in their words', text: intakeDraft.goals }].filter((x) => x.text).map((x) => (
                <div key={x.label} className="mt-3">
                  <p className="text-[13px] text-foreground/75">{say(x.label)}</p>
                  <p className="mt-0.5 font-display text-[16.5px] leading-relaxed text-foreground">{x.text}</p>
                </div>
              ))}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button className="h-11 rounded-full px-5" onClick={() => {
                  setDrafts((d) => ({ ...d, ...(intakeDraft.concerns && { presenting_concerns: intakeDraft.concerns }), ...(intakeDraft.goals && { goals: intakeDraft.goals }) }));
                  setIntakeDraft(null);
                }}>{say('Use and edit')}</Button>
                <Button variant="ghost" className="h-11 rounded-full px-5" onClick={() => setIntakeDraft(null)}>{say('Start blank')}</Button>
              </div>
            </div>
          )}

          <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-card-border bg-card">
            {rows.map((r) => {
              const draft = drafts[r.key];
              const id = `tp-${r.key}`;
              if (draft !== undefined) {
                return (
                  <form key={r.key} className="px-5 py-5" onSubmit={(e) => { e.preventDefault(); void save(r.key); }}>
                    <label htmlFor={id} className="text-[14px] font-semibold text-foreground">{say(r.label)}</label>
                    {r.key === 'review_date'
                      ? <Input id={id} type="date" autoFocus value={draft} onChange={(e) => write(r.key, e.target.value)} className="mt-2 h-12 w-52 text-[16px]" />
                      : <Textarea id={id} rows={4} maxLength={4000} autoFocus value={draft} placeholder={r.placeholder && say(r.placeholder)} onChange={(e) => write(r.key, e.target.value)} className="mt-2 resize-none text-[16px] leading-relaxed" />}
                    <div className="mt-3 flex gap-2">
                      <Button type="submit" disabled={saving === r.key} className="h-11 rounded-full px-6">{saving === r.key ? say('Saving…') : say('Save')}</Button>
                      <Button type="button" variant="ghost" className="h-11 rounded-full px-5" onClick={() => close(r.key)}>{say('Cancel')}</Button>
                    </div>
                  </form>
                );
              }
              const words = plan[r.key].trim();
              return (
                <button key={r.key} type="button" onClick={() => write(r.key, plan[r.key])}
                  className="flex min-h-[60px] w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                  <span className="min-w-0">
                    <span className={words ? 'block text-[13.5px] text-muted-foreground' : 'block text-[16px] text-foreground'}>{say(r.label)}</span>
                    {words && <span className="mt-1 block whitespace-pre-line break-words text-[16px] leading-relaxed text-foreground">{r.key === 'review_date' ? format(dayOf(words), 'd MMM yyyy') : words}</span>}
                  </span>
                  <span className="shrink-0 text-[14.5px] font-semibold text-forest">{words ? say('Edit') : say('Add')}</span>
                </button>
              );
            })}
          </div>

          <PlanGoals therapistId={therapistId} clientId={clientId} />

          <div className="flex min-h-[64px] items-center justify-between gap-4 rounded-[22px] bg-sage-pale px-5 py-5">
            <span>
              <label htmlFor="tp-share" className="block text-[16px] font-medium text-foreground">{say('Share with {{clientName}}', { clientName })}</label>
              <span id="tp-share-note" className="mt-0.5 block text-[13.5px] text-muted-foreground">{plan.shared_with_client ? say('They see it in My therapist. Your notes stay private.') : say('{{clientName}} only sees it when you share it.', { clientName })}</span>
            </span>
            <Switch id="tp-share" aria-describedby="tp-share-note" checked={plan.shared_with_client} disabled={saving === 'share'} onCheckedChange={(v) => void share(v)} />
          </div>
        </>
      )}
    </section>
  );
}
