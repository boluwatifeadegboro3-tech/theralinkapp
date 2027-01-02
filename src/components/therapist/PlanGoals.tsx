import { useCallback, useEffect, useState } from 'react';
import { Check, CheckCircle2, ChevronDown, Circle, PauseCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import type { Database } from '@/integrations/supabase/types';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';

type Goal = Pick<Database['public']['Tables']['therapist_plan_goals']['Row'], 'id' | 'title' | 'status' | 'progress_note' | 'target_date' | 'achieved_at'>;
export type GoalStatus = 'working' | 'achieved' | 'paused';
const STATUS_LABEL: Record<GoalStatus, string> = { working: 'Working on it', achieved: 'Achieved', paused: 'Paused' };
const STATUS_ICON = { working: Circle, achieved: CheckCircle2, paused: PauseCircle } as const;
export const MAX_PLAN_GOALS = 12;

/** "2 of 5 achieved": counted only from goals the therapist marked, never estimated. */
export function goalProgress(goals: { status: string }[]): { achieved: number; total: number } {
  return { achieved: goals.filter((g) => g.status === 'achieved').length, total: goals.length };
}

const SELECT = 'id, title, status, progress_note, target_date, achieved_at';

/**
 * Goals on one client's personal plan. The therapist adds them and marks
 * progress; the client reads them when the plan is shared (readOnly).
 */
export function PlanGoals({ therapistId, clientId, readOnly = false }: { therapistId: string; clientId: string; readOnly?: boolean }) {
  const say = useSay();
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('therapist_plan_goals').select(SELECT)
      .eq('therapist_user_id', therapistId).eq('client_user_id', clientId).order('created_at');
    setFailed(!!error);
    setGoals(data ?? []);
    setLoading(false);
  }, [therapistId, clientId]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads this pair's goals from the server
  useEffect(() => { setLoading(true); load(); }, [load]);

  const fail = () => toast({ title: say("Couldn't save that"), description: say('Nothing was changed. Please try again.'), variant: 'destructive' });

  const add = async () => {
    const value = title.trim().slice(0, 200);
    if (!value || busy || goals.length >= MAX_PLAN_GOALS) return;
    setBusy(true);
    const { data, error } = await supabase.from('therapist_plan_goals')
      .insert({ therapist_user_id: therapistId, client_user_id: clientId, title: value }).select(SELECT).single();
    setBusy(false);
    if (error || !data) return fail();
    setGoals((g) => [...g, data]); setTitle('');
  };
  const update = async (id: string, patch: Partial<Pick<Goal, 'status' | 'progress_note'>>) => {
    const before = goals;
    setGoals((g) => g.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    const { error } = await supabase.from('therapist_plan_goals').update(patch).eq('id', id);
    if (error) { setGoals(before); fail(); }
  };
  const remove = async (id: string) => {
    const before = goals;
    setGoals((g) => g.filter((x) => x.id !== id));
    const { error } = await supabase.from('therapist_plan_goals').delete().eq('id', id);
    if (error) { setGoals(before); fail(); }
  };

  if (loading) return readOnly ? null : <BrandLoader />;
  if (readOnly && goals.length === 0) return null;
  const { achieved, total } = goalProgress(goals);

  const progress = total > 0 && <p className="text-[13.5px] text-muted-foreground tabular-nums">{say('{{achieved}} of {{total}} achieved', { achieved, total })}</p>;
  const statusOf = (g: Goal) => ((g.status as GoalStatus) in STATUS_LABEL ? (g.status as GoalStatus) : 'working');

  if (readOnly) {
    return (
      <div className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-sans text-sm font-medium text-foreground">{say('Goals we are tracking')}</h3>
          {progress}
        </div>
        <ul className="space-y-3">
          {goals.map((g) => {
            const status = statusOf(g);
            const Icon = STATUS_ICON[status];
            return (
              <li key={g.id} className="flex items-start gap-2.5 rounded-xl border border-border p-4">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${status === 'achieved' ? 'text-primary' : 'text-muted-foreground'}`} aria-hidden="true" />
                <div className="min-w-0 space-y-1">
                  <p className="break-words text-sm text-foreground">{g.title}</p>
                  <p className="text-xs text-muted-foreground">{say(STATUS_LABEL[status])}</p>
                  {g.progress_note && <p className="whitespace-pre-line text-sm text-foreground/80">{g.progress_note}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <section aria-labelledby="plan-goals-title" className="space-y-3">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h3 id="plan-goals-title" className="font-display text-[23px] leading-tight text-foreground">{say('Goals')}</h3>
        {progress}
      </div>
      {failed && <p className="px-1 text-sm text-destructive" role="alert">{say('Goals could not be loaded.')} <button type="button" className="underline" onClick={load}>{say('Try again')}</button></p>}
      <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-card-border bg-card">
        {total === 0 && !failed && <p className="px-5 py-4 text-[15px] text-muted-foreground">{say('No goals yet. Add one in their own words, then mark it as you go.')}</p>}
        {total > 0 && (
          <ul className="divide-y divide-border">
            {goals.map((g) => {
              const status = statusOf(g);
              const expanded = open === g.id;
              return (
                <li key={g.id}>
                  <div className="flex items-start">
                    <button type="button" aria-pressed={status === 'achieved'} aria-label={`${say('Achieved')}: ${g.title}`}
                      onClick={() => update(g.id, { status: status === 'achieved' ? 'working' : 'achieved' })}
                      className="flex h-14 w-14 shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${status === 'achieved' ? 'border-forest bg-forest text-forest-foreground' : 'border-muted-foreground/60'}`}>
                        {status === 'achieved' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                    </button>
                    <button type="button" aria-expanded={expanded} aria-controls={`goal-${g.id}`} onClick={() => setOpen(expanded ? null : g.id)}
                      className="flex min-h-14 min-w-0 flex-1 items-start justify-between gap-3 py-4 pr-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      <span className="min-w-0">
                        <span className="block break-words font-display text-[20px] leading-snug text-foreground">{g.title}</span>
                        {/* What has happened is always said, so a goal is never only a line of text. */}
                        {!expanded && (
                          <span className="mt-1 block text-[15.5px] leading-relaxed text-muted-foreground">
                            {[
                              status === 'achieved' && g.achieved_at ? say('Achieved on {{date}}', { date: format(new Date(g.achieved_at), 'd MMMM') }) : say(STATUS_LABEL[status]),
                              g.progress_note ?? (status === 'working' ? say('Tap to add what has happened so far') : null),
                            ].filter(Boolean).join('. ')}
                          </span>
                        )}
                      </span>
                      <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  </div>
                  <div id={`goal-${g.id}`} hidden={!expanded} className="space-y-3 px-5 pb-5 pl-14">
                    <div role="group" aria-label={say('Progress on: {{title}}', { title: g.title })} className="flex flex-wrap gap-2">
                      {(Object.keys(STATUS_LABEL) as GoalStatus[]).map((s) => (
                        <button key={s} type="button" aria-pressed={status === s} onClick={() => update(g.id, { status: s })}
                          className={`min-h-11 rounded-full border px-4 text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${status === s ? 'border-forest bg-forest text-forest-foreground' : 'border-border text-foreground hover:border-forest'}`}>
                          {say(STATUS_LABEL[s])}
                        </button>
                      ))}
                    </div>
                    <Input
                      aria-label={say('Progress note for: {{title}}', { title: g.title })}
                      className="h-12 text-[16px]"
                      maxLength={500}
                      placeholder={say('Progress note (optional)')}
                      defaultValue={g.progress_note ?? ''}
                      onBlur={(e) => { const v = e.target.value.trim() || null; if (v !== (g.progress_note ?? null)) update(g.id, { progress_note: v }); }}
                    />
                    <button type="button" onClick={() => remove(g.id)} className="min-h-11 text-left text-[14.5px] font-semibold text-destructive hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {say('Remove goal: {{title}}', { title: g.title })}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {goals.length >= MAX_PLAN_GOALS ? (
          <p className="px-5 py-4 text-[14px] text-muted-foreground">{say('A plan holds up to {{MAX_PLAN_GOALS}} goals. Remove one to add another.', { MAX_PLAN_GOALS })}</p>
        ) : (
          <form className="flex items-center gap-2 px-5 py-4" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <Input aria-label={say('Add a goal')} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder={say('Add a goal')} className="h-12 min-w-0 flex-1 text-[16px]" />
            {title.trim() && <Button type="submit" disabled={busy} className="h-12 rounded-full px-5">{say('Add')}</Button>}
          </form>
        )}
      </div>
    </section>
  );
}
