import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { localDate, type PlanAnswers, type PlanDayRow, type PlanStep } from '@/lib/dailyPlan';

export interface PlanRow { id: string; area: string; answers: PlanAnswers; status: string; started_at: string }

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
      const { data, error } = await supabase.from('user_daily_plans').select('id, area, answers, status, started_at').eq('user_id', user.id);
      if (cancelled) return;
      if (error) { setFailed(true); setLoadedKey(key); return; }
      const rows = (data ?? []).map((r) => ({ ...r, answers: (r.answers ?? {}) as PlanAnswers }));
      setPlans(rows);
      const chosen = area ? rows.find((p) => p.area === area) : rows.find((p) => p.status === 'active');
      if (chosen) {
        const res = await supabase.from('user_daily_plan_days').select('day_number, done_steps, evening_note, first_done_on').eq('plan_id', chosen.id);
        if (cancelled) return;
        if (res.error) { setFailed(true); setLoadedKey(key); return; }
        setDays(res.data ?? []);
      } else {
        setDays([]);
      }
      setLoadedKey(key);
    })();
    return () => { cancelled = true; };
  }, [user, area, key, setFailed]);

  /** Starts (or restarts with new answers) the plan for a topic and makes it the active one. */
  /**
   * Starts (or restarts with new answers) the plan for a topic and makes it the
   * active one. An existing plan is updated by id: an upsert would let the
   * database's "pause other plans" trigger touch the same row twice and fail.
   */
  const start = useCallback(async (topic: string, answers: PlanAnswers): Promise<boolean> => {
    if (!user) return false;
    const existing = plans.find((p) => p.area === topic);
    const query = existing
      ? supabase.from('user_daily_plans').update({ answers: answers as never, status: 'active' }).eq('id', existing.id)
      : supabase.from('user_daily_plans').insert({ user_id: user.id, area: topic, answers: answers as never, status: 'active' });
    const { data, error } = await query.select('id, area, answers, status, started_at').single();
    if (error || !data) { notifyChangeFailed(); return false; }
    const row = { ...data, answers: (data.answers ?? {}) as PlanAnswers };
    setPlans((prev) => [...prev.filter((p) => p.area !== topic).map((p) => (p.status === 'active' ? { ...p, status: 'paused' } : p)), row]);
    return true;
  }, [user, plans]);

  const writeDay = useCallback(async (next: PlanDayRow, previous: PlanDayRow[], onFail: () => void) => {
    if (!user || !plan) return false;
    const { error } = await supabase.from('user_daily_plan_days').upsert(
      { plan_id: plan.id, user_id: user.id, day_number: next.day_number, done_steps: next.done_steps, evening_note: next.evening_note, first_done_on: next.first_done_on },
      { onConflict: 'plan_id,day_number' },
    );
    if (error) { setDays(previous); onFail(); return false; }
    return true;
  }, [user, plan]);

  const dayRow = (n: number): PlanDayRow => days.find((d) => d.day_number === n) ?? { day_number: n, done_steps: [], evening_note: null, first_done_on: null };

  /** Ticks or unticks one step of a day. */
  const toggleStep = useCallback(async (dayNumber: number, step: PlanStep) => {
    const previous = days;
    const row = dayRow(dayNumber);
    const done = row.done_steps.includes(step) ? row.done_steps.filter((s) => s !== step) : [...row.done_steps, step];
    const next = { ...row, done_steps: done, first_done_on: row.first_done_on ?? localDate() };
    setDays([...days.filter((d) => d.day_number !== dayNumber), next]);
    return writeDay(next, previous, notifyChangeFailed);
    // dayRow reads `days`, which is listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, writeDay]);

  /** Saves the evening answer; saving it also ticks the evening step. */
  const saveNote = useCallback(async (dayNumber: number, note: string) => {
    const previous = days;
    const row = dayRow(dayNumber);
    const text = note.trim() ? note.trim().slice(0, 2000) : null;
    const done = text && !row.done_steps.includes('evening') ? [...row.done_steps, 'evening'] : row.done_steps;
    const next = { ...row, evening_note: text, done_steps: done, first_done_on: row.first_done_on ?? localDate() };
    setDays([...days.filter((d) => d.day_number !== dayNumber), next]);
    return writeDay(next, previous, notifySaveFailed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, writeDay]);

  return { loading, failed, retry, plans, plan, days, start, toggleStep, saveNote };
}
