import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { AREA_ORDER, areaMeta, valueFor, type AreaKey } from '@/hooks/useWellbeingAreas';
import { markFocusPlanDirty } from '@/lib/focusPlanDirty';
import { AREA_OUTCOMES } from '@/lib/focusGoalPlan';
import { invokeFn } from '@/lib/invokeFn';

/**
 * Regenerates today's plan right away instead of waiting for it to notice
 * the dirty flag on its own next load (e.g. only once the dashboard is
 * revisited) — mirrors FocusAreas.tsx's scheduleRegenerate, minus the
 * debounce, since a goal change is a single deliberate action rather than
 * a run of rapid toggles.
 */
function triggerFocusPlanRegenerate(language: string) {
  void invokeFn('generate-focus-plan', { force: true, local_hour: new Date().getHours(), language })
    .then(() => { try { window.dispatchEvent(new CustomEvent('theralink:focus-plan-ready')); } catch { /* ignore */ } })
    .catch(() => {});
}

/**
 * Phase 6 — one wellbeing goal at a time, with a recorded starting point,
 * a timeframe, and an honest review at the end.
 */

export interface WellbeingGoal {
  id: string;
  area_key: string;
  desired_outcome: string | null;
  statement: string;
  /** The person's own words about their day-to-day and what they're
   * already planning — folded into the goal's daily concern so steps are
   * grounded in their real routine. Optional, skippable. */
  context: string | null;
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

// AREA_OUTCOMES (src/lib/focusGoalPlan.ts) holds the same kind of canonical,
// stored-verbatim English values as OUTCOME_OPTIONS above, just one set per
// area instead of one shared set. Same pattern as OUTCOME_KEYS: a parallel
// slug array per area, keyed into focusGoal.areaOutcomes.<area>.<slug>.
const AREA_OUTCOME_KEYS: Record<string, string[]> = {
  mood: ['moreOkayDays', 'noticeMoodsEarly', 'enjoyableThing', 'lessFlatEvenings'],
  stress: ['catchOverwhelm', 'switchOffAfterWork', 'lessTenseBody', 'handleBusyDays'],
  energy: ['throughAfternoon', 'wakeWithMore', 'paceMyDay', 'moveBodyABit'],
  sleep: ['fallAsleepEasier', 'wakeMoreRested', 'steadierBedtime', 'backToSleep'],
  emotional: ['calmDownFaster', 'nameMyFeelings', 'reactLessChoice', 'feelSteadierDayToDay'],
};

export function outcomeLabel(t: TFunction, outcome: string): string {
  const idx = OUTCOME_OPTIONS.indexOf(outcome);
  if (idx >= 0) {
    const slug = OUTCOME_KEYS[idx];
    return slug ? t(`focusGoal.outcomes.${slug}`) : outcome;
  }
  for (const [area, options] of Object.entries(AREA_OUTCOMES)) {
    const areaIdx = options.indexOf(outcome);
    if (areaIdx >= 0) {
      const slug = AREA_OUTCOME_KEYS[area]?.[areaIdx];
      return slug ? t(`focusGoal.areaOutcomes.${area}.${slug}`) : outcome;
    }
  }
  return outcome;
}

/** DB column is `timeframe_days CHECK (BETWEEN 7 AND 365)` — keep any
 * user-entered custom duration inside that same range before it's saved. */
export function clampTimeframeDays(days: number): number {
  if (!Number.isFinite(days)) return 30;
  return Math.min(365, Math.max(7, Math.round(days)));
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
  const isKnownOutcome =
    OUTCOME_OPTIONS.includes(outcome) || Object.values(AREA_OUTCOMES).some((options) => options.includes(outcome));
  if (!isKnownOutcome) {
    // A genuinely custom, user-typed outcome has no translation key of its
    // own (it's already whatever the person wrote) — just place it in a
    // translated sentence template instead of a hardcoded English suffix.
    return t('focusGoal.suggestStatementCustomTemplate', { outcome });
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

/** How far the current value has moved from the goal's recorded starting
 * point, rounded to one decimal. Null when either side is unavailable. */
export function goalMovement(
  goal: Pick<WellbeingGoal, 'baseline_value'>,
  current: number | null,
): number | null {
  if (current == null || goal.baseline_value == null) return null;
  return Math.round((current - Number(goal.baseline_value)) * 10) / 10;
}

export interface GoalCheckpoint {
  dayNumber: number;
  date: string;
  kind: 'checkin' | 'midpoint' | 'review';
}

/**
 * Deterministic checkpoints at 25/50/75/100% of a goal's own timeframe —
 * no new table, nothing to go stale: started_on/ends_on/timeframe_days
 * already fully determine these. Scales naturally: close together for a
 * short goal, further apart for a long one. The 100% mark is exactly
 * `ends_on`, which is the existing end-of-timeframe review flow already
 * built into WellbeingGoal.tsx's finish() — reused as-is, not rebuilt.
 */
export function computeCheckpoints(goal: Pick<WellbeingGoal, 'started_on' | 'timeframe_days'>): GoalCheckpoint[] {
  const total = goal.timeframe_days;
  const marks: Array<[number, GoalCheckpoint['kind']]> = [
    [0.25, 'checkin'],
    [0.5, 'midpoint'],
    [0.75, 'checkin'],
    [1, 'review'],
  ];
  const start = new Date(goal.started_on);
  return marks.map(([frac, kind]) => {
    const dayNumber = Math.max(1, Math.round(total * frac));
    const date = new Date(start);
    date.setDate(date.getDate() + dayNumber);
    return { dayNumber, date: date.toISOString().slice(0, 10), kind };
  });
}

/** The next checkpoint that hasn't passed yet, or null once all have. */
export function nextCheckpoint(goal: Pick<WellbeingGoal, 'started_on' | 'timeframe_days'>, today: string): GoalCheckpoint | null {
  return computeCheckpoints(goal).find((c) => c.date >= today) ?? null;
}

export interface GoalProgressSince {
  /** The area's 0-10 average over just the check-ins recorded since the
   * goal started. Null when there isn't a single one yet. */
  current: number | null;
  /** How many check-ins actually had a value for this area in that window —
   * shown so "against your starting point" never implies more certainty
   * than the data backs up. */
  checkInCount: number;
}

/**
 * "Against your starting point" only means something if "now" genuinely
 * reflects what's happened since the goal started — useWellbeingAreas()'s
 * current value is a generic rolling 30-day window that, for any goal
 * younger than 30 days, is mostly made of check-ins from BEFORE the goal
 * even existed. This reads check-ins only from started_on onward and
 * averages this one area the same way useWellbeingAreas() does (via the
 * shared valueFor()), so the comparison is actually "since you started."
 */
export function useGoalProgressSince(goal: Pick<WellbeingGoal, 'area_key' | 'started_on'> | null | undefined) {
  const { user } = useAuth();
  return useQuery<GoalProgressSince>({
    queryKey: ['goal-progress-since', user?.id, goal?.area_key, goal?.started_on],
    enabled: !!user?.id && !!goal,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, additional_notes')
        .eq('user_id', user!.id)
        .gte('created_at', `${goal!.started_on}T00:00:00.000Z`)
        .order('created_at', { ascending: true });
      if (error) throw error;
      const values = (data ?? [])
        .map((row) => valueFor(goal!.area_key as AreaKey, row))
        .filter((v): v is number => v != null);
      if (!values.length) return { current: null, checkInCount: 0 };
      const current = Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10;
      return { current, checkInCount: values.length };
    },
  });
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
  const { i18n } = useTranslation();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      areaKey: string;
      outcome: string;
      statement: string;
      context?: string;
      timeframeDays: number;
      baseline: number | null;
    }) => {
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + input.timeframeDays);
      const iso = (d: Date) => d.toISOString().slice(0, 10);

      // One goal at a time — close anything still running first.
      const { error: closeError } = await supabase
        .from('wellbeing_goals')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('user_id', user!.id)
        .in('status', ['active', 'paused']);
      if (closeError) throw closeError;

      const { data, error } = await supabase
        .from('wellbeing_goals')
        .insert({
          user_id: user!.id,
          area_key: input.areaKey,
          desired_outcome: input.outcome,
          statement: input.statement,
          context: input.context?.trim() || null,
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
      // generate-focus-plan now reads the active goal server-side and gives
      // it a guaranteed daily step — without this, a newly-set goal has no
      // visible effect until the plan's own next natural regeneration.
      markFocusPlanDirty();
      triggerFocusPlanRegenerate(i18n.language);
    },
  });
}

export function useDeleteGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('wellbeing_goals').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wellbeing-goals-past'] });
    },
  });
}

export function useUpdateGoal() {
  const qc = useQueryClient();
  const { i18n } = useTranslation();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => {
      const { error } = await supabase.from('wellbeing_goals').update(patch as never).eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: ['wellbeing-goal'] });
      qc.invalidateQueries({ queryKey: ['wellbeing-goals-past'] });
      // A patch that ends the goal (status -> completed/ended) should drop
      // its guaranteed daily step the same day, not linger until tomorrow.
      const status = variables.patch.status;
      if (status === 'completed' || status === 'ended') {
        markFocusPlanDirty();
        triggerFocusPlanRegenerate(i18n.language);
      }
    },
  });
}
