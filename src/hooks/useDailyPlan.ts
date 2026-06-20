import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type DailyPlanPhase = 'morning' | 'midday' | 'evening';
export type DailyPlanMode = 'support' | 'arc' | 'close';

export interface DailyPlanStep {
  phase?: DailyPlanPhase;
  kind: 'skill' | 'tool' | 'companion' | 'journal' | 'ritual' | 'check-in';
  title: string;
  why: string;
  route: string;
  done_at: string | null;
}

export interface DailyPlan {
  id: string;
  user_id: string;
  plan_date: string;
  theme_line: string;
  steps: DailyPlanStep[];
  refresh_count: number;
  generated_at: string;
  reflection_text?: string | null;
  reflection_at?: string | null;
}

export interface SupportContext {
  reason: 'low_mood' | 'spiral' | 'saved_path';
  primaryRoute: string;
  primaryLabel: string;
  message: string;
}

function todayLocalISO() {
  const d = new Date();
  const tzOff = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOff).toISOString().slice(0, 10);
}

function currentPhase(): DailyPlanPhase {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'midday';
  return 'evening';
}

export function useDailyPlan() {
  const { user } = useAuth();
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [support, setSupport] = useState<SupportContext | null>(null);
  const [supportDismissed, setSupportDismissed] = useState(false);

  const generate = useCallback(async (force = false) => {
    if (!user?.id) return;
    setError(null);
    if (force) setRefreshing(true);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('generate-daily-plan', {
        body: { refresh: force },
      });
      if (fnErr) throw fnErr;
      if (data?.plan) setPlan(data.plan as DailyPlan);
      else if (data?.error) setError(String(data.error));
    } catch (e: any) {
      setError(e?.message || 'Could not generate plan');
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [user?.id]);

  // Initial: fetch today's plan, else generate
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) { setLoading(false); return; }
      setLoading(true);
      const today = todayLocalISO();
      const sb = supabase as any;
      const { data } = await sb
        .from('daily_plans')
        .select('*')
        .eq('user_id', user.id)
        .eq('plan_date', today)
        .maybeSingle();
      if (cancelled) return;
      if (data) {
        setPlan(data as DailyPlan);
        setLoading(false);
      } else {
        await generate(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, generate]);

  // Decide Right Now Support mode based on today's signals
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      const sb = supabase as any;
      const today = todayLocalISO();
      const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const since18h = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();

      const [ciRes, spiralRes, pathRes] = await Promise.all([
        sb.from('check_ins')
          .select('mood_int,stress_int,created_at')
          .eq('user_id', user.id)
          .gte('created_at', `${today}T00:00:00`)
          .order('created_at', { ascending: false })
          .limit(1),
        sb.from('spiral_sessions')
          .select('id,resolved_at,created_at')
          .eq('user_id', user.id)
          .gte('created_at', since24h)
          .order('created_at', { ascending: false })
          .limit(1),
        sb.from('user_tool_entries')
          .select('id,entry_data,created_at')
          .eq('user_id', user.id)
          .eq('tool_type', 'focus_path')
          .gte('created_at', since18h)
          .order('created_at', { ascending: false })
          .limit(1),
      ]);
      if (cancelled) return;

      const latest = ciRes?.data?.[0];
      const lowMood = latest && typeof latest.mood_int === 'number' && latest.mood_int <= 3;
      const highStress = latest && typeof latest.stress_int === 'number' && latest.stress_int >= 8;

      const spiral = spiralRes?.data?.[0];
      const unresolvedSpiral = spiral && !spiral.resolved_at;

      const pathRow = pathRes?.data?.[0];
      const ed = (pathRow?.entry_data ?? {}) as any;
      const unfinishedPath =
        pathRow && !ed.resolved_at && !ed.escalated_at && ed.plan;

      // Priority: saved path -> spiral -> low mood
      if (unfinishedPath) {
        setSupport({
          reason: 'saved_path',
          primaryRoute: '/focus/path',
          primaryLabel: 'Continue your path',
          message: "You have a path saved from earlier. Pick up where you left off.",
        });
      } else if (unresolvedSpiral) {
        setSupport({
          reason: 'spiral',
          primaryRoute: '/moments/spiralling',
          primaryLabel: "Open spiral support",
          message: "Things were spiralling recently. Let's slow it down together.",
        });
      } else if (lowMood || highStress) {
        setSupport({
          reason: 'low_mood',
          primaryRoute: '/emergency-calm',
          primaryLabel: 'Try a 2-minute reset',
          message: "It sounds heavy right now. A short reset can change the next ten minutes.",
        });
      } else {
        setSupport(null);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, plan?.id]);

  // Auto-tick: when check-ins or tool entries change, mark matching steps done
  const autoTick = useCallback(async () => {
    if (!plan || !user?.id) return;
    const sb = supabase as any;
    const today = todayLocalISO();
    const [{ data: ci }, { data: te }] = await Promise.all([
      sb.from('check_ins').select('created_at,reflection_text,free_text')
        .eq('user_id', user.id).gte('created_at', `${today}T00:00:00`),
      sb.from('user_tool_entries').select('tool_id,tool_type,completed_at')
        .eq('user_id', user.id).gte('completed_at', `${today}T00:00:00`),
    ]);

    const checkedInToday = (ci ?? []).length > 0;
    const journaledToday = (ci ?? []).some(
      (r: any) => (r.reflection_text && r.reflection_text.trim()) || (r.free_text && r.free_text.trim())
    );
    const toolTypes = new Set<string>(
      (te ?? []).map((t: any) => String(t.tool_type || t.tool_id || ''))
    );

    let changed = false;
    const next = plan.steps.map((s) => {
      if (s.done_at) return s;
      let matched = false;
      if (s.kind === 'check-in' && checkedInToday) matched = true;
      else if (s.kind === 'journal' && journaledToday) matched = true;
      else if (s.kind === 'ritual' && Array.from(toolTypes).some((k) => k.includes('evening') || k.includes('ritual'))) matched = true;
      else if (s.kind === 'skill' && Array.from(toolTypes).some((k) => k.startsWith('moment_') || k.startsWith('tool_'))) matched = true;
      else if (s.kind === 'tool' && Array.from(toolTypes).some((k) => k.startsWith('tool_'))) matched = true;
      else if (s.kind === 'companion' && Array.from(toolTypes).some((k) => k.startsWith('co-') || k.startsWith('companion'))) matched = true;
      if (matched) { changed = true; return { ...s, done_at: new Date().toISOString() }; }
      return s;
    });
    if (changed) {
      setPlan({ ...plan, steps: next });
      await sb.from('daily_plans').update({ steps: next }).eq('id', plan.id);
    }
  }, [plan, user?.id]);

  useEffect(() => {
    autoTick();
    const onFocus = () => autoTick();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [autoTick]);

  const toggleStep = useCallback(async (index: number) => {
    if (!plan) return;
    const sb = supabase as any;
    const next = plan.steps.map((s, i) =>
      i === index ? { ...s, done_at: s.done_at ? null : new Date().toISOString() } : s
    );
    setPlan({ ...plan, steps: next });
    await sb.from('daily_plans').update({ steps: next }).eq('id', plan.id);
  }, [plan]);

  const refresh = useCallback(() => generate(true), [generate]);

  const saveReflection = useCallback(async (text: string) => {
    if (!plan) return;
    const sb = supabase as any;
    const trimmed = (text || '').trim().slice(0, 200);
    const now = new Date().toISOString();
    setPlan({ ...plan, reflection_text: trimmed, reflection_at: now });
    await sb.from('daily_plans')
      .update({ reflection_text: trimmed || null, reflection_at: now })
      .eq('id', plan.id);
  }, [plan]);

  const dismissSupport = useCallback(() => setSupportDismissed(true), []);

  const phase = useMemo(currentPhase, [plan?.id]);

  const mode: DailyPlanMode = useMemo(() => {
    if (support && !supportDismissed) return 'support';
    if (plan && plan.steps.length > 0 && plan.steps.every((s) => s.done_at)) return 'close';
    return 'arc';
  }, [support, supportDismissed, plan]);

  return {
    plan,
    loading,
    refreshing,
    error,
    toggleStep,
    refresh,
    canRefresh: !!plan && plan.refresh_count < 3,
    mode,
    phase,
    support,
    dismissSupport,
    saveReflection,
  };
}
