import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Circle, PauseCircle, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import type { Database } from '@/integrations/supabase/types';
import { useSay } from '@/i18n/plain';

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

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h5 className="text-sm font-medium text-foreground">{readOnly ? say('Goals we are tracking') : say('Goals to track')}</h5>
        {total > 0 && <p className="text-xs text-muted-foreground tabular-nums">{say('{{achieved}} of {{total}} achieved', { achieved, total })}</p>}
      </div>
      {failed && <p className="text-sm text-destructive" role="alert">{say('Goals could not be loaded.')} <button type="button" className="underline" onClick={load}>{say('Try again')}</button></p>}
      {!readOnly && total === 0 && !failed && (
        <p className="text-sm text-muted-foreground">{say('No goals yet. Add one in their own words, then mark it as you go.')}</p>
      )}
      <ul className="space-y-3">
        {goals.map((g) => {
          const status = (g.status as GoalStatus) in STATUS_LABEL ? (g.status as GoalStatus) : 'working';
          const Icon = STATUS_ICON[status];
          return (
            <li key={g.id} className="rounded-xl border border-border p-4">
              <div className="flex items-start gap-2.5">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${status === 'achieved' ? 'text-primary' : 'text-muted-foreground'}`} aria-hidden="true" />
                <div className="min-w-0 flex-1 space-y-3">
                  <p className={`text-sm break-words ${status === 'achieved' ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{g.title}</p>
                  {readOnly ? (
                    <>
                      <p className="text-xs text-muted-foreground">{STATUS_LABEL[status]}</p>
                      {g.progress_note && <p className="text-sm text-foreground/80 whitespace-pre-line">{g.progress_note}</p>}
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Select value={status} onValueChange={(v) => update(g.id, { status: v })}>
                        <SelectTrigger className="h-11 w-44 text-sm" aria-label={say('Progress on: {{title}}', { title: g.title })}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(Object.keys(STATUS_LABEL) as GoalStatus[]).map((s) => <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input
                        aria-label={say('Progress note for: {{title}}', { title: g.title })}
                        className="h-11 min-w-[160px] flex-1 text-sm"
                        maxLength={500}
                        placeholder={say('Progress note (optional)')}
                        defaultValue={g.progress_note ?? ''}
                        onBlur={(e) => { const v = e.target.value.trim() || null; if (v !== (g.progress_note ?? null)) update(g.id, { progress_note: v }); }}
                      />
                      <Button type="button" variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground" aria-label={say('Remove goal: {{title}}', { title: g.title })} onClick={() => remove(g.id)}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {!readOnly && (
        goals.length >= MAX_PLAN_GOALS ? (
          <p className="text-xs text-muted-foreground">{say('A plan holds up to {{MAX_PLAN_GOALS}} goals. Remove one to add another.', { MAX_PLAN_GOALS })}</p>
        ) : (
          <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <div className="min-w-0 flex-1 space-y-1.5">
              <Label htmlFor={`goal-new-${clientId}`}>{say('Add a goal')}</Label>
              <Input id={`goal-new-${clientId}`} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder={say('e.g. Sleep through the night four times a week')} className="h-11" />
            </div>
            <Button type="submit" variant="outline" disabled={!title.trim() || busy} className="h-11 gap-1.5"><Plus className="h-4 w-4" aria-hidden="true" />{say('Add')}</Button>
          </form>
        )
      )}
    </div>
  );
}
