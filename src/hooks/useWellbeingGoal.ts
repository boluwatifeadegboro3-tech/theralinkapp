import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { AREA_ORDER, areaMeta, type AreaKey } from '@/hooks/useWellbeingAreas';

/**
 * Phase 6 — one wellbeing goal at a time, with a recorded starting point,
 * a timeframe, and an honest review at the end.
 */

export interface WellbeingGoal {
  id: string;
  area_key: string;
  desired_outcome: string | null;
  statement: string;
  timeframe_days: number;
  started_on: string;
  ends_on: string;
  baseline_value: number | null;
  status: 'active' | 'completed' | 'paused' | 'ended';
  review_note: string | null;
  review_outcome: string | null;
}

// Canonical English values — stored as-is in wellbeing_goals.desired_outcome,
// never translated in place (existing rows already hold this exact text).
// Display labels are looked up via outcomeLabel()/timeframeOptions() instead.
export const TIMEFRAME_OPTIONS = [
  { days: 14, label: '14 days', blurb: 'A short experiment' },
  { days: 30, label: '30 days', blurb: 'Enough time to see real change' },
  { days: 90, label: '90 days', blurb: 'For something that moves slowly' },
];

export const OUTCOME_OPTIONS = [
  'Feel steadier day to day',
  'Have fewer difficult days',
  'Handle it better when it hits',
  'Understand what sets it off',
];

const OUTCOME_KEYS = ['feelSteadier', 'fewerDifficultDays', 'handleBetter', 'understandTrigger'];
const TIMEFRAME_KEYS = ['days14', 'days30', 'days90'];

export function outcomeLabel(t: TFunction, outcome: string): string {
  const idx = OUTCOME_OPTIONS.indexOf(outcome);
  const slug = OUTCOME_KEYS[idx];
  return slug ? t(`focusGoal.outcomes.${slug}`) : outcome;
}

export function timeframeOptions(t: TFunction) {
  return TIMEFRAME_OPTIONS.map((opt, i) => ({
    days: opt.days,
    label: t(`focusGoal.timeframeOptions.${TIMEFRAME_KEYS[i]}.label`),
    blurb: t(`focusGoal.timeframeOptions.${TIMEFRAME_KEYS[i]}.blurb`),
  }));
}

export function goalAreaLabel(t: TFunction, key: string) {
  return areaMeta(t, key as AreaKey).label ?? key;
}

export const GOAL_AREAS = AREA_ORDER;

export function suggestStatement(t: TFunction, areaKey: string, outcome: string) {
  if (OUTCOME_OPTIONS.indexOf(outcome) < 0) {
    return `${outcome} over the coming weeks.`;
  }
  return t('focusGoal.suggestStatementTemplate', {
    outcome: outcomeLabel(t, outcome).toLowerCase(),
    area: goalAreaLabel(t, areaKey).toLowerCase(),
  });
}

export function daysBetween(a: string, b: string) {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.round(ms / 86400000);
}

export function useActiveGoal() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['wellbeing-goal', user?.id],
    enabled: !!user?.id,
    queryFn: async (): Promise<WellbeingGoal | null> => {
      const { data, error } = await supabase
        .from('wellbeing_goals')
        .select('*')
        .eq('user_id', user!.id)
        .in('status', ['active', 'paused'])
        .order('created_at', { ascending: false })
        .limit(1);
      if (error) throw error;
      return (data?.[0] as WellbeingGoal) ?? null;
    },
  });
}

export function usePastGoals() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['wellbeing-goals-past', user?.id],
    enabled: !!user?.id,
    queryFn: async (): Promise<WellbeingGoal[]> => {
      const { data, error } = await supabase
        .from('wellbeing_goals')
        .select('*')
        .eq('user_id', user!.id)
        .in('status', ['completed', 'ended'])
        .order('ends_on', { ascending: false })
        .limit(10);
      if (error) throw error;
      return (data ?? []) as WellbeingGoal[];
    },
  });
}

export function useCreateGoal() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      areaKey: string;
      outcome: string;
      statement: string;
      timeframeDays: number;
      baseline: number | null;
    }) => {
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + input.timeframeDays);
      const iso = (d: Date) => d.toISOString().slice(0, 10);

      // One goal at a time — close anything still running first.
      await supabase
        .from('wellbeing_goals')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('user_id', user!.id)
        .in('status', ['active', 'paused']);

      const { data, error } = await supabase
        .from('wellbeing_goals')
        .insert({
          user_id: user!.id,
          area_key: input.areaKey,
          desired_outcome: input.outcome,
          statement: input.statement,
          timeframe_days: input.timeframeDays,
          started_on: iso(start),
          ends_on: iso(end),
          baseline_value: input.baseline,
          baseline_captured_at: new Date().toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      return data as WellbeingGoal;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wellbeing-goal'] });
      qc.invalidateQueries({ queryKey: ['wellbeing-goals-past'] });
    },
  });
}

export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => {
      const { error } = await supabase.from('wellbeing_goals').update(patch as never).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wellbeing-goal'] });
      qc.invalidateQueries({ queryKey: ['wellbeing-goals-past'] });
    },
  });
}
