import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import {
  JOURNEYS,
  buildJourneySteps,
  buildThemeLine,
  pickJourney,
  rememberVariant,
  type JourneyKey,
  type JourneyStep,
  type VariantHistory,
} from '@/lib/dailyJourneys';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';

export type DailyPlanPhase = 'morning' | 'midday' | 'evening';
export type DailyPlanMode = 'support' | 'arc' | 'close';

export interface DailyPlanStep extends JourneyStep {
  done_at: string | null;
}

export interface DailyPlan {
  id: string;
  user_id: string;
  plan_date: string;
  theme_line: string;
  steps: DailyPlanStep[];
  journey_key?: JourneyKey;
  journey_title?: string;
  generated_at: string;
  reflection_text?: string | null;
  reflection_at?: string | null;
  variant_history?: VariantHistory;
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

function hydrateSteps(steps: any[]): DailyPlanStep[] {
  if (!Array.isArray(steps)) return [];
  return steps.map((s: any) => ({
    phase: s?.phase ?? 'morning',
    kind: s?.kind ?? 'check-in',
    route: s?.route ?? '/check-in',
    emoji: s?.emoji ?? '✨',
    label: s?.label ?? s?.title ?? 'Open',
    minutes: typeof s?.minutes === 'number' ? s.minutes : 2,
    why: s?.why ?? '',
    variant_id: s?.variant_id ?? `${s?.phase ?? 'morning'}_default`,
    title: s?.title ?? s?.label ?? '',
    done_at: s?.done_at ?? null,
  }));
}

export function useDailyPlan() {
  const { user } = useAuth();
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [support, setSupport] = useState<SupportContext | null>(null);
  const [supportDismissed, setSupportDismissed] = useState(false);

  const normalizePlan = useCallback((raw: any): DailyPlan | null => {
    if (!raw) return null;
    const journeyKey: JourneyKey | undefined = raw.journey_key ?? undefined;
    const journey = journeyKey ? JOURNEYS[journeyKey] : null;
    return {
      ...raw,
      journey_key: journeyKey,
      journey_title: journey?.title ?? raw.journey_title ?? '',
      steps: hydrateSteps(raw.steps),
      variant_history: (raw.variant_history ?? {}) as VariantHistory,
    } as DailyPlan;
  }, []);

  const generate = useCallback(async () => {
    if (!user?.id) return;
    setError(null);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('generate-daily-plan', {
        body: {},
      });
      if (fnErr) throw fnErr;
      if (data?.plan) setPlan(normalizePlan(data.plan));
      else if (data?.error) setError(String(data.error));
    } catch (e: any) {
      setError(e?.message || 'Could not generate plan');
    } finally {
      setLoading(false);
    }
  }, [user?.id, normalizePlan]);

  // Initial: fetch today's plan, else generate. Also refresh stale plans
  // that were created before the variant rotation / kind-diversity rollout.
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
        const steps: any[] = Array.isArray(data.steps) ? data.steps : [];
        const missingVariantId = steps.length < 3 || steps.some((s) => !s?.variant_id);
        const noHistoryColumn = data.variant_history === null || data.variant_history === undefined;
        const kinds = new Set(steps.map((s) => String(s?.kind || '')));
        const allSameKind = steps.length >= 3 && kinds.size === 1;
        if (missingVariantId || noHistoryColumn || allSameKind) {
          await generate();
        } else {
          setPlan(normalizePlan(data));
          setLoading(false);
        }
      } else {
        await generate();
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, generate, normalizePlan]);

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
      const unfinishedPath = pathRow && !ed.resolved_at && !ed.escalated_at && ed.plan;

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
          primaryLabel: 'Open spiral support',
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

  // Live re-derive: if today's plan's journey no longer matches the strongest
  // current signal AND no step has been completed yet, swap the journey in place.
  useEffect(() => {
    if (!plan || !user?.id) return;
    const anyDone = plan.steps.some((s) => s.done_at);
    if (anyDone) return; // don't pull the rug once they've started

    let cancelled = false;
    (async () => {
      const sb = supabase as any;
      const today = todayLocalISO();
      const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const [ciTodayRes, tagsRes, spiralRes, focusRes] = await Promise.all([
        sb.from('check_ins')
          .select('mood_int,stress_int,created_at')
          .eq('user_id', user.id)
          .gte('created_at', `${today}T00:00:00`)
          .order('created_at', { ascending: false })
          .limit(1),
        sb.from('check_ins')
          .select('feeling_tags,created_at')
          .eq('user_id', user.id)
          .gte('created_at', since7d)
          .order('created_at', { ascending: false })
          .limit(30),
        sb.from('spiral_sessions')
          .select('id,resolved_at')
          .eq('user_id', user.id)
          .gte('created_at', since24h)
          .limit(1),
        sb.from('user_focus_areas')
          .select('focus_area_id')
          .eq('user_id', user.id),
      ]);
      if (cancelled) return;

      const latest = ciTodayRes?.data?.[0];
      const tagFreq = new Map<string, number>();
      for (const row of tagsRes?.data ?? []) {
        for (const t of row.feeling_tags ?? []) {
          const k = String(t).toLowerCase();
          tagFreq.set(k, (tagFreq.get(k) || 0) + 1);
        }
      }
      const recentTags = [...tagFreq.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
      const recentSpiral = (spiralRes?.data ?? []).some((s: any) => !s.resolved_at);
      const focusAreas = (focusRes?.data ?? []).map((f: any) => String(f.focus_area_id || ''));

      const selection = pickJourney({
        mood: latest?.mood_int ?? null,
        stress: latest?.stress_int ?? null,
        recentTags,
        recentSpiral,
        focusAreas,
      });

      if (selection.key === plan.journey_key) return;

      const seed = `${user.id}-${today}`;
      const history = plan.variant_history ?? {};
      const newSteps = buildJourneySteps(selection.key, seed, history);
      const newTheme = buildThemeLine(selection, seed);
      const journey = JOURNEYS[selection.key];

      let nextHistory = history;
      for (const s of newSteps) {
        nextHistory = rememberVariant(nextHistory, selection.key, s.phase, s.variant_id);
      }

      setPlan({
        ...plan,
        journey_key: selection.key,
        journey_title: journey.title,
        theme_line: newTheme,
        steps: newSteps as DailyPlanStep[],
        variant_history: nextHistory,
      });

      await sb.from('daily_plans')
        .update({
          journey_key: selection.key,
          theme_line: newTheme,
          steps: newSteps,
          variant_history: nextHistory,
        })
        .eq('id', plan.id);
    })();
    return () => { cancelled = true; };
  }, [plan?.id, user?.id]);

  // Auto-tick from real user activity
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

  const saveReflection = useCallback(async (text: string) => {
    if (!plan) return;
    const sb = supabase as any;
    const trimmed = (text || '').trim().slice(0, 200);
    const now = new Date().toISOString();
    setPlan({ ...plan, reflection_text: trimmed, reflection_at: now });
    await sb.from('daily_plans')
      .update({ reflection_text: trimmed || null, reflection_at: now })
      .eq('id', plan.id);
    triggerIntelligenceUpdate();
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
    error,
    toggleStep,
    mode,
    phase,
    support,
    dismissSupport,
    saveReflection,
  };
}
