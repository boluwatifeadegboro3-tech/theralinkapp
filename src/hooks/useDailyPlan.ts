import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { localDate, stepIsCurrent, type PlanAnswers, type PlanDayRow, type PlanOutline } from '@/lib/dailyPlan';
import { askStep, hasOwnWords, NEEDS_HELP, type PersonalStep, type PlanAnswer } from '@/lib/personalPlan';
import type { DailyPlan } from '@/config/dailyPlans/types';

/**
 * Steps being written or already asked for while the app is open, so Home and
 * the plan page share one request, and a plan without AI is not asked again
 * each time it opens.
 */
const asked = new Map<string, Promise<PlanAnswer<PersonalStep>>>();
export const forgetAskedSteps = () => asked.clear();

const PLAN_COLUMNS = 'id, area, answers, status, started_at, outline';

export interface PlanRow { id: string; area: string; answers: PlanAnswers; status: string; started_at: string; outline: PlanOutline | null }

const toPlan = (r: { answers: unknown; outline?: unknown } & Omit<PlanRow, 'answers' | 'outline'>): PlanRow =>
  ({ ...r, answers: (r.answers ?? {}) as PlanAnswers, outline: (r.outline ?? null) as PlanOutline | null });

/**
 * The signed-in person's daily plans and the days of one of them. Reads that
 * fail say so (never shown as "no plan"), and failed writes put the screen
 * back to what is stored.
 */
export function useDailyPlan(area?: string) {
  const { user } = useAuth();
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [days, setDays] = useState<PlanDayRow[]>([]);

  const plan = area ? plans.find((p) => p.area === area) ?? null : plans.find((p) => p.status === 'active') ?? null;

  const key = `${user?.id ?? ''}|${area ?? ''}|${attempt}`;
  const loading = !!user && loadedKey !== key;

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.from('user_daily_plans').select(PLAN_COLUMNS).eq('user_id', user.id);
      if (cancelled) return;
      if (error) { setFailed(true); setLoadedKey(key); return; }
      const rows = (data ?? []).map(toPlan);
      setPlans(rows);
      const chosen = area ? rows.find((p) => p.area === area) : rows.find((p) => p.status === 'active');
      if (chosen) {
        const res = await supabase.from('user_daily_plan_days').select('day_number, done_steps, evening_note, first_done_on, step, outcome').eq('plan_id', chosen.id);
        if (cancelled) return;
        if (res.error) { setFailed(true); setLoadedKey(key); return; }
        setDays((res.data ?? []) as unknown as PlanDayRow[]);
      } else {
        setDays([]);
      }
      setLoadedKey(key);
    })();
    return () => { cancelled = true; };
  }, [user, area, key, setFailed]);

  /**
   * Starts (or restarts with new answers) the plan for a topic and makes it the
   * active one. An existing plan is updated by id: an upsert would let the
   * database's "pause other plans" trigger touch the same row twice and fail.
   */
  const start = useCallback(async (topic: string, answers: PlanAnswers, outline: PlanOutline | null): Promise<boolean> => {
    if (!user) return false;
    const existing = plans.find((p) => p.area === topic);
    const values = { answers: answers as never, outline: outline as never, status: 'active' };
    const query = existing
      ? supabase.from('user_daily_plans').update(values).eq('id', existing.id)
      : supabase.from('user_daily_plans').insert({ user_id: user.id, area: topic, ...values });
    const { data, error } = await query.select(PLAN_COLUMNS).single();
    if (error || !data) { notifySaveFailed(); return false; }
    const row = toPlan(data);
    setPlans((prev) => [...prev.filter((p) => p.area !== topic).map((p) => (p.status === 'active' ? { ...p, status: 'paused' } : p)), row]);
    return true;
  }, [user, plans]);

  // Always the newest rows, so two saves close together never undo each other.
  const latest = useRef<PlanDayRow[]>([]);
  useEffect(() => { latest.current = days; }, [days]);

  /** Saves part of a day. `typed` when it holds something the person wrote, so a failure offers to try again. */
  const saveDay = useCallback(async (dayNumber: number, patch: Partial<Omit<PlanDayRow, 'day_number'>>, { typed = false } = {}): Promise<boolean> => {
    if (!user || !plan) return false;
    const before = latest.current.find((d) => d.day_number === dayNumber);
    const next: PlanDayRow = { done_steps: [], evening_note: null, first_done_on: null, step: null, outcome: null, ...before, ...patch, day_number: dayNumber };
    const show = (row: PlanDayRow | undefined) => {
      latest.current = [...latest.current.filter((d) => d.day_number !== dayNumber), ...(row ? [row] : [])];
      setDays(latest.current);
    };
    show(next);
    const { error } = await supabase.from('user_daily_plan_days').upsert(
      { plan_id: plan.id, user_id: user.id, day_number: dayNumber, ...patch } as never,
      { onConflict: 'plan_id,day_number' },
    );
    if (error) { show(before); (typed ? notifySaveFailed : notifyChangeFailed)(); return false; }
    return true;
  }, [user, plan]);

  /** The step for a day in the person's own situation, saved once written. Null means: use the written plan. */
  const writeStep = useCallback(async (config: DailyPlan, dayNumber: number, date: string, language: string, { again = false } = {}): Promise<PlanAnswer<PersonalStep>> => {
    if (!plan || !hasOwnWords(plan.answers)) return null;
    const row = latest.current.find((d) => d.day_number === dayNumber);
    if (!again && stepIsCurrent(row, date, language)) return row?.step ?? null;
    const id = [plan.id, dayNumber, date, language].join('|');
    if (again) asked.delete(id);
    const wait = asked.get(id) ?? askStep({ plan: config, answers: plan.answers, outline: plan.outline, rows: latest.current, language, date, day: dayNumber });
    asked.set(id, wait);
    const step = await wait;
    if (step && step !== NEEDS_HELP) await saveDay(dayNumber, { step: { ...step, date, language } });
    return step;
  }, [plan, saveDay]);

  /** Saves the four weeks and look backs, or that the plan is finished. */
  const savePlan = useCallback(async (patch: { outline?: PlanOutline; status?: 'active' | 'finished' }): Promise<boolean> => {
    if (!plan) return false;
    const { data, error } = await supabase.from('user_daily_plans').update(patch as never).eq('id', plan.id).select(PLAN_COLUMNS).single();
    if (error || !data) { notifyChangeFailed(); return false; }
    setPlans((prev) => prev.map((p) => (p.id === plan.id ? toPlan(data) : p)));
    return true;
  }, [plan]);

  /** Marks how the day went and that it is over: the next one opens tomorrow. */
  const answerDay = useCallback((dayNumber: number, outcome: PlanDayRow['outcome'], note: string) => {
    const before = latest.current.find((d) => d.day_number === dayNumber);
    return saveDay(dayNumber, {
      outcome, evening_note: note.trim() ? note.trim().slice(0, 2000) : null, first_done_on: before?.first_done_on ?? localDate(),
    }, { typed: true });
  }, [saveDay]);

  return { loading, failed, retry, plans, plan, days, start, saveDay, savePlan, answerDay, writeStep };
}
