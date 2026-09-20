import { useEffect } from 'react';
import { channelId } from '@/lib/realtime';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { differenceInDays, subDays, subMonths } from 'date-fns';
import { format } from '@/lib/dateFormat';
export interface TrendItem {
  key: string;
  label: string;
  direction: 'up' | 'down' | 'flat';
  good: boolean;
  percent: number | null;
  /** Plain-English phrase, e.g. "Mood improving". */
  phrase: string;
  detail: string;
}

export interface WheelPoint {
  key: string;
  label: string;
  now: number;   // 0..100
  start: number; // 0..100
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  body: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  body: string;
  earned: boolean;
}

/** One "then vs now" comparison row, fully labelled. */
export interface ComparisonRow {
  key: string;
  measure: string;
  scale: string;
  betterWhen: 'higher' | 'lower';
  then: number | null;
  now: number | null;
  thenLabel: string;
  nowLabel: string;
  direction: 'up' | 'down' | 'flat' | 'unknown';
  good: boolean | null;
  sentence: string;
}

export interface NoticeItem {
  id: string;
  kind: 'strength' | 'pattern' | 'prediction' | 'observation';
  title: string;
  body: string;
  basis: string;
}

/** One point per day, used by the range chart. */
export interface DailyPoint {
  date: string; // yyyy-MM-dd
  mood: number | null;
  stress: number | null;
}

export interface TrackProgressItem {
  trackId: string;
  name: string;
  completed: number;
  total: number;
  active: boolean;
}

export interface WinItem {
  id: string;
  text: string;
}


const DIM_LABEL_KEYS: Record<string, string> = {
  anxiety: 'anxiety',
  stress: 'stress',
  mood: 'mood',
  emotional_regulation: 'calm',
  confidence: 'confidence',
  self_esteem: 'selfEsteem',
  motivation: 'motivation',
  energy: 'energy',
  sleep: 'sleep',
  social_connection: 'social',
  burnout: 'burnout',
  overthinking: 'overthinking',
  relationships: 'relationships',
  work_study_stress: 'workStudy',
  recovery: 'recovery',
  coping_usage: 'copingTools',
  reflection_consistency: 'reflection',
};
function dimLabel(t: TFunction, dimension: string): string {
  const slug = DIM_LABEL_KEYS[dimension];
  return slug ? t(`progress.journeyData.dimLabels.${slug}`) : dimension;
}

// Filters out null/undefined before averaging — a check-in with an
// unanswered mood/stress rating must be excluded, not silently coerced to 0
// and dragged into the sum (which is exactly what `null` does in JS numeric
// addition).
const avg = (xs: (number | null | undefined)[]) => {
  const nums = xs.filter((v): v is number => v != null);
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
};
const pct = (from: number | null, to: number | null) => {
  if (from === null || to === null || from === 0) return null;
  return Math.round(((to - from) / from) * 100);
};
const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export function useJourneyData() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation('dashboard');

  const queryClient = useQueryClient();

  // Everything on the Progress page must move with every check-in.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`journey-check-ins:${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'check_ins', filter: `user_id=eq.${user.id}` },
        () => { void queryClient.invalidateQueries({ queryKey: ['journey-data', user.id] }); },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id, queryClient]);

  return useQuery({
    queryKey: ['journey-data', user?.id, i18n.language],
    refetchOnMount: 'always',
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const [
        checkInsRes,
        reflectionsRes,
        toolsRes,
        spiralsRes,
        dimsRes,
        linkRes,
        profileRes,
        trackProgressRes,
        moduleCompletionsRes,
        modulesRes,
      ] = await Promise.all([
          supabase
            .from('check_ins')
            .select('id, mood_int, stress_int, created_at, feeling_tags')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })
            .limit(2000),
          supabase
            .from('reflections')
            .select('id, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })
            .limit(2000),
          supabase
            .from('user_tool_entries')
            .select('id, tool_type, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })
            .limit(2000),
          supabase
            .from('spiral_sessions')
            .select('id, started_at, completed_at, duration_seconds, state_stabilised, created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })
            .limit(1000),
          (supabase as any)
            .from('wellbeing_dimensions')
            .select('dimension, status_score, direction, last_updated_at')
            .eq('user_id', user.id),
          supabase
            .from('therapist_clients')
            .select('id, created_at, therapist_user_id')
            .eq('client_user_id', user.id)
            .eq('status', 'active')
            .order('created_at', { ascending: true })
            .limit(1),
          supabase.from('profiles').select('created_at, nickname').eq('id', user.id).maybeSingle(),
          supabase
            .from('user_track_progress')
            .select('track_id, is_active, tracks(name)')
            .eq('user_id', user.id)
            .limit(50),
          supabase
            .from('module_completions')
            .select('module_id, modules(track_id)')
            .eq('user_id', user.id)
            .limit(2000),
          supabase.from('modules').select('id, track_id').eq('status', 'published').limit(3000),
        ]);


      const checkIns = (checkInsRes.data ?? []) as any[];
      const reflections = (reflectionsRes.data ?? []) as any[];
      const tools = (toolsRes.data ?? []) as any[];
      const spirals = (spiralsRes.data ?? []) as any[];
      const dims = ((dimsRes as any)?.data ?? []) as any[];
      const link = ((linkRes.data ?? []) as any[])[0] ?? null;
      const profile = (profileRes.data ?? null) as any;
      const trackRows = ((trackProgressRes as any)?.data ?? []) as any[];
      const completionRows = ((moduleCompletionsRes as any)?.data ?? []) as any[];
      const moduleRows = ((modulesRes as any)?.data ?? []) as any[];


      const joinedAt = profile?.created_at ?? checkIns[0]?.created_at ?? new Date().toISOString();
      const daysSinceJoin = Math.max(0, differenceInDays(new Date(), new Date(joinedAt)));
      const hasAnyCheckIn = checkIns.length > 0;

      // Baseline = the first 14 days of actual check-in activity (not of account
      // age — someone who signs up and only starts logging weeks later still
      // deserves a baseline). Now = the last 14 days.
      const firstCheckInAt = checkIns.length ? new Date(checkIns[0].created_at) : new Date(joinedAt);
      const baselineCutoff = new Date(firstCheckInAt.getTime() + 14 * 86400000);
      let baseline = checkIns.filter((c) => new Date(c.created_at) <= baselineCutoff);
      let recent = checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 14));

      // If the two windows are the same rows (everything logged inside one
      // fortnight) compare the earlier half against the later half instead, so
      // trends and the wheel read something real rather than a flat zero.
      const overlapping =
        checkIns.length >= 4 && baseline.length === checkIns.length && recent.length === checkIns.length;
      if (overlapping) {
        const mid = Math.floor(checkIns.length / 2);
        baseline = checkIns.slice(0, mid);
        recent = checkIns.slice(mid);
      }

      const baseMood = avg(baseline.map((c) => c.mood_int));
      const nowMood = avg(recent.map((c) => c.mood_int));
      const baseStress = avg(baseline.map((c) => c.stress_int));
      const nowStress = avg(recent.map((c) => c.stress_int));

      const hasEnough = checkIns.length >= 4 && baseline.length >= 2 && recent.length >= 1;


      const dayKeySet = (rows: any[]) =>
        new Set(rows.map((c) => format(new Date(c.created_at), 'yyyy-MM-dd'))).size;

      const consistencyDays = dayKeySet(
        checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 30)),
      );

      // Trends
      const trends: TrendItem[] = [];
      const pushTrend = (
        key: string,
        label: string,
        from: number | null,
        to: number | null,
        higherIsBetter: boolean,
        detail: string,
        phrases: { better: string; worse: string; flat: string },
      ) => {
        const p = pct(from, to);
        const direction: 'up' | 'down' | 'flat' = p === null || Math.abs(p) < 3 ? 'flat' : p > 0 ? 'up' : 'down';
        const good = direction === 'flat' ? true : higherIsBetter ? direction === 'up' : direction === 'down';
        const phrase = direction === 'flat' ? phrases.flat : good ? phrases.better : phrases.worse;
        trends.push({
          key,
          label,
          direction,
          good,
          percent: p === null ? null : Math.abs(p),
          phrase,
          detail,
        });
      };
      pushTrend('mood', t('progress.journeyData.trends.mood.label'), baseMood, nowMood, true, t('progress.journeyData.trends.mood.detail'), {
        better: t('progress.journeyData.trends.mood.better'),
        worse: t('progress.journeyData.trends.mood.worse'),
        flat: t('progress.journeyData.trends.mood.flat'),
      });
      pushTrend('stress', t('progress.journeyData.trends.stress.label'), baseStress, nowStress, false, t('progress.journeyData.trends.stress.detail'), {
        better: t('progress.journeyData.trends.stress.better'),
        worse: t('progress.journeyData.trends.stress.worse'),
        flat: t('progress.journeyData.trends.stress.flat'),
      });

      const baseReflections = reflections.filter((r) => new Date(r.created_at) <= baselineCutoff).length;
      const recentReflections = reflections.filter((r) => new Date(r.created_at) >= subDays(new Date(), 14)).length;
      pushTrend('reflection', t('progress.journeyData.trends.reflection.label'), baseReflections || null, recentReflections || null, true, t('progress.journeyData.trends.reflection.detail'), {
        better: t('progress.journeyData.trends.reflection.better'),
        worse: t('progress.journeyData.trends.reflection.worse'),
        flat: t('progress.journeyData.trends.reflection.flat'),
      });

      const baseTools = tools.filter((tl) => new Date(tl.created_at) <= baselineCutoff).length;
      const recentTools = tools.filter((tl) => new Date(tl.created_at) >= subDays(new Date(), 14)).length;
      pushTrend('coping', t('progress.journeyData.trends.coping.label'), baseTools || null, recentTools || null, true, t('progress.journeyData.trends.coping.detail'), {
        better: t('progress.journeyData.trends.coping.better'),
        worse: t('progress.journeyData.trends.coping.worse'),
        flat: t('progress.journeyData.trends.coping.flat'),
      });

      for (const d of dims) {
        const label = dimLabel(t, d.dimension);
        if (trends.some((tr) => tr.label === label)) continue;
        const dir = d.direction === 'improving' ? 'up' : d.direction === 'worsening' ? 'down' : 'flat';
        trends.push({
          key: `dim-${d.dimension}`,
          label,
          direction: dir as any,
          good: dir !== 'down',
          percent: null,
          phrase: dir === 'up'
            ? t('progress.journeyData.trends.dim.improving', { label })
            : dir === 'down'
              ? t('progress.journeyData.trends.dim.needsAttention', { label })
              : t('progress.journeyData.trends.dim.steady', { label }),
          detail: t('progress.journeyData.trends.dim.detail'),
        });
      }

      // Wellbeing wheel
      const wheel: WheelPoint[] = dims.length
        ? dims.slice(0, 9).map((d) => ({
            key: d.dimension,
            label: dimLabel(t, d.dimension),
            now: clamp(Number(d.status_score) || 0),
            start: clamp((Number(d.status_score) || 0) - (d.direction === 'improving' ? 12 : d.direction === 'worsening' ? -8 : 2)),
          }))
        : [
            { key: 'mood', label: t('progress.journeyData.dimLabels.mood'), now: clamp((nowMood ?? 0) * 10), start: clamp((baseMood ?? 0) * 10) },
            { key: 'calm', label: t('progress.journeyData.dimLabels.calm'), now: clamp(100 - (nowStress ?? 0) * 10), start: clamp(100 - (baseStress ?? 0) * 10) },
            { key: 'reflection', label: t('progress.journeyData.dimLabels.reflection'), now: clamp(recentReflections * 12), start: clamp(baseReflections * 12) },
            { key: 'coping', label: t('progress.journeyData.dimLabels.copingTools'), now: clamp(recentTools * 12), start: clamp(baseTools * 12) },
            { key: 'consistency', label: t('progress.journeyData.wheelLabels.consistency'), now: clamp(consistencyDays * 5), start: clamp(baseline.length * 5) },
          ];
      const wheelReady = hasEnough;
      const wheelGrown = [...wheel]
        .filter((p) => p.now - p.start >= 5)
        .sort((a, b) => b.now - b.start - (a.now - a.start))
        .slice(0, 2)
        .map((p) => p.label);

      // Recovery: how long a hard moment takes to settle.
      const withDuration = spirals.filter((s) => (s.duration_seconds ?? 0) > 0);
      let recoveryStart: number | null = null;
      let recoveryNow: number | null = null;
      if (withDuration.length >= 2) {
        const third = Math.max(1, Math.floor(withDuration.length / 3));
        recoveryStart = Math.round((avg(withDuration.slice(0, third).map((s) => s.duration_seconds)) ?? 0) / 60);
        recoveryNow = Math.round((avg(withDuration.slice(-third).map((s) => s.duration_seconds)) ?? 0) / 60);
      }
      const recoveryFaster =
        recoveryStart && recoveryNow && recoveryStart > 0
          ? Math.round(((recoveryStart - recoveryNow) / recoveryStart) * 100)
          : null;

      // Streaks (used by timeline, milestones and the headline).
      const dayKeys = [...new Set(checkIns.map((c) => format(new Date(c.created_at), 'yyyy-MM-dd')))].sort();
      let run = 1;
      let longestRun = dayKeys.length ? 1 : 0;
      let streakDate: string | null = null;
      for (let i = 1; i < dayKeys.length; i++) {
        const gap = differenceInDays(new Date(dayKeys[i]), new Date(dayKeys[i - 1]));
        run = gap === 1 ? run + 1 : 1;
        longestRun = Math.max(longestRun, run);
        if (run === 7 && !streakDate) streakDate = dayKeys[i];
      }
      // Consecutive weeks with at least one check-in.
      const weekKeys = new Set(checkIns.map((c) => format(new Date(c.created_at), 'RRRR-II')));
      let weekStreak = 0;
      for (let i = 0; i < 52; i++) {
        const key = format(subDays(new Date(), i * 7), 'RRRR-II');
        if (weekKeys.has(key)) weekStreak += 1;
        else break;
      }

      // Timeline
      const events: TimelineEvent[] = [];
      events.push({
        id: 'join',
        date: joinedAt,
        title: t('progress.journeyData.timeline.join.title'),
        body: t('progress.journeyData.timeline.join.body'),
      });
      if (checkIns[0]) {
        events.push({
          id: 'first-checkin',
          date: checkIns[0].created_at,
          title: t('progress.journeyData.timeline.firstCheckin.title'),
          body: t('progress.journeyData.timeline.firstCheckin.body', { mood: checkIns[0].mood_int }),
        });
      }
      if (reflections[0]) {
        events.push({
          id: 'first-reflection',
          date: reflections[0].created_at,
          title: t('progress.journeyData.timeline.firstReflection.title'),
          body: t('progress.journeyData.timeline.firstReflection.body'),
        });
      }
      if (tools[0]) {
        events.push({
          id: 'first-tool',
          date: tools[0].created_at,
          title: t('progress.journeyData.timeline.firstTool.title'),
          body: t('progress.journeyData.timeline.firstTool.body'),
        });
      }
      if (streakDate) {
        events.push({
          id: 'streak7',
          date: new Date(streakDate).toISOString(),
          title: t('progress.journeyData.timeline.streak7.title'),
          body: t('progress.journeyData.timeline.streak7.body'),
        });
      }
      if (link) {
        events.push({
          id: 'therapist',
          date: link.created_at,
          title: t('progress.journeyData.timeline.therapist.title'),
          body: t('progress.journeyData.timeline.therapist.body'),
        });
      }
      if (hasEnough && nowMood !== null && baseMood !== null && nowMood > baseMood + 0.5) {
        events.push({
          id: 'mood-up',
          date: new Date().toISOString(),
          title: t('progress.journeyData.timeline.moodUp.title'),
          body: t('progress.journeyData.timeline.moodUp.body', { base: baseMood.toFixed(1), now: nowMood.toFixed(1) }),
        });
      }
      if (hasEnough && nowStress !== null && baseStress !== null && nowStress < baseStress - 0.5) {
        events.push({
          id: 'stress-down',
          date: new Date().toISOString(),
          title: t('progress.journeyData.timeline.stressDown.title'),
          body: t('progress.journeyData.timeline.stressDown.body', { base: baseStress.toFixed(1), now: nowStress.toFixed(1) }),
        });
      }
      events.sort((a, b) => (a.date < b.date ? -1 : 1));

      // Milestones, in human words.
      const milestones: MilestoneItem[] = [
        {
          id: 'first-reflection',
          title: t('progress.journeyData.milestones.firstReflection.title'),
          body: t('progress.journeyData.milestones.firstReflection.body'),
          earned: reflections.length > 0,
        },
        {
          id: 'first-week',
          title: t('progress.journeyData.milestones.firstWeek.title'),
          body: t('progress.journeyData.milestones.firstWeek.body'),
          earned: !!streakDate,
        },
        {
          id: 'fifty-checkins',
          title: t('progress.journeyData.milestones.fiftyCheckins.title'),
          body: t('progress.journeyData.milestones.fiftyCheckins.body'),
          earned: checkIns.length >= 50,
        },
        {
          id: 'hundred-reflections',
          title: t('progress.journeyData.milestones.hundredReflections.title'),
          body: t('progress.journeyData.milestones.hundredReflections.body'),
          earned: reflections.length >= 100,
        },
        {
          id: 'therapist',
          title: t('progress.journeyData.milestones.therapist.title'),
          body: t('progress.journeyData.milestones.therapist.body'),
          earned: !!link,
        },
        {
          id: 'tool-user',
          title: t('progress.journeyData.milestones.toolUser.title'),
          body: t('progress.journeyData.milestones.toolUser.body'),
          earned: tools.length >= 10,
        },
        {
          id: 'calmest',
          title: t('progress.journeyData.milestones.calmest.title'),
          body: t('progress.journeyData.milestones.calmest.body'),
          earned: !!(baseStress && nowStress && nowStress < baseStress),
        },
        {
          id: 'happiest',
          title: t('progress.journeyData.milestones.happiest.title'),
          body: t('progress.journeyData.milestones.happiest.body'),
          earned: !!(baseMood && nowMood && nowMood > baseMood),
        },
      ];

      // "Then and now" comparison rows, fully labelled.
      const rowFor = (
        key: string,
        measure: string,
        scale: string,
        betterWhen: 'higher' | 'lower',
        then: number | null,
        now: number | null,
        thenLabel: string,
        nowLabel: string,
      ): ComparisonRow => {
        let direction: ComparisonRow['direction'] = 'unknown';
        let good: boolean | null = null;
        if (then !== null && now !== null) {
          const diff = now - then;
          direction = Math.abs(diff) < 0.2 ? 'flat' : diff > 0 ? 'up' : 'down';
          good = direction === 'flat' ? null : betterWhen === 'higher' ? diff > 0 : diff < 0;
        }
        const fmt = (n: number | null) => (n === null ? t('progress.journeyData.comparisons.noData') : Number.isInteger(n) ? String(n) : n.toFixed(1));
        let sentence: string;
        if (then === null || now === null) {
          sentence = t('progress.journeyData.comparisons.notEnough', { measure: measure.toLowerCase() });
        } else if (direction === 'flat') {
          sentence = t('progress.journeyData.comparisons.same', { measure, thenLabel: thenLabel.toLowerCase() });
        } else {
          const tail = good
            ? t('progress.journeyData.comparisons.goodDirection')
            : t('progress.journeyData.comparisons.worthNoticing', {
                direction: betterWhen === 'higher' ? t('progress.journeyData.comparisons.lower') : t('progress.journeyData.comparisons.higher'),
              });
          sentence = t('progress.journeyData.comparisons.changed', {
            measure, then: fmt(then), thenLabel: thenLabel.toLowerCase(), now: fmt(now), nowLabel: nowLabel.toLowerCase(), tail,
          });
        }
        return { key, measure, scale, betterWhen, then, now, thenLabel, nowLabel, direction, good, sentence };
      };

      const monthAgoRows = checkIns.filter((c) => {
        const d = new Date(c.created_at);
        return d >= subMonths(new Date(), 1) && d < subDays(new Date(), 7);
      });
      const lastWeekRows = checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 7));

      const comparisons: ComparisonRow[] = [
        rowFor('mood', t('progress.journeyData.comparisons.measures.mood'), t('progress.journeyData.comparisons.scales.outOf10Higher'), 'higher', baseMood, nowMood, t('progress.journeyData.comparisons.labels.whenJoined'), t('progress.journeyData.comparisons.labels.now')),
        rowFor('stress', t('progress.journeyData.comparisons.measures.stress'), t('progress.journeyData.comparisons.scales.outOf10Lower'), 'lower', baseStress, nowStress, t('progress.journeyData.comparisons.labels.whenJoined'), t('progress.journeyData.comparisons.labels.now')),
        rowFor(
          'checkins',
          t('progress.journeyData.comparisons.measures.checkins'),
          t('progress.journeyData.comparisons.scales.daysShowedUp'),
          'higher',
          monthAgoRows.length || null,
          lastWeekRows.length || null,
          t('progress.journeyData.comparisons.labels.earlierThisMonth'),
          t('progress.journeyData.comparisons.labels.last7Days'),
        ),
        rowFor(
          'reflections',
          t('progress.journeyData.comparisons.measures.reflections'),
          t('progress.journeyData.comparisons.scales.entriesInPeriod'),
          'higher',
          baseReflections || null,
          recentReflections || null,
          t('progress.journeyData.comparisons.labels.first2Weeks'),
          t('progress.journeyData.comparisons.labels.last14Days'),
        ),
      ];

      // Who you're becoming. No numbers, only supported statements.
      const becoming: string[] = [];
      if (checkIns.length >= 10) becoming.push(t('progress.journeyData.becoming.selfAware'));
      if (tools.length >= 5) becoming.push(t('progress.journeyData.becoming.pauseAndReach'));
      if (link) becoming.push(t('progress.journeyData.becoming.askForHelp'));
      if (recoveryFaster !== null && recoveryFaster > 5) becoming.push(t('progress.journeyData.becoming.recoveringFaster'));
      if (weekStreak >= 3 || longestRun >= 7) becoming.push(t('progress.journeyData.becoming.buildingHabits'));
      if (reflections.length >= 5) becoming.push(t('progress.journeyData.becoming.puttingIntoWords'));
      if (nowStress !== null && baseStress !== null && nowStress < baseStress) {
        becoming.push(t('progress.journeyData.becoming.lessPressure'));
      }

      // What we notice. Interpretations, not counts.
      const notices: NoticeItem[] = [];

      // Pattern: mood after reflections.
      if (reflections.length >= 3 && checkIns.length >= 6) {
        const reflectionDays = new Set(reflections.map((r) => format(new Date(r.created_at), 'yyyy-MM-dd')));
        const after: number[] = [];
        const other: number[] = [];
        for (const c of checkIns) {
          const prevDay = format(subDays(new Date(c.created_at), 1), 'yyyy-MM-dd');
          const sameDay = format(new Date(c.created_at), 'yyyy-MM-dd');
          if (reflectionDays.has(prevDay) || reflectionDays.has(sameDay)) after.push(c.mood_int);
          else other.push(c.mood_int);
        }
        const a = avg(after);
        const b = avg(other);
        if (a !== null && b !== null && a - b >= 0.4) {
          notices.push({
            id: 'reflection-mood',
            kind: 'pattern',
            title: t('progress.journeyData.notices.reflectionMood.title'),
            body: t('progress.journeyData.notices.reflectionMood.body', { a: a.toFixed(1), b: b.toFixed(1) }),
            basis: t('progress.journeyData.notices.reflectionMood.basis'),
          });
        }
      }

      // Prediction: stress after tool use.
      if (tools.length >= 3 && checkIns.length >= 6) {
        const toolDays = new Set(tools.map((t) => format(new Date(t.created_at), 'yyyy-MM-dd')));
        const after: number[] = [];
        const other: number[] = [];
        for (const c of checkIns) {
          const prevDay = format(subDays(new Date(c.created_at), 1), 'yyyy-MM-dd');
          if (toolDays.has(prevDay)) after.push(c.stress_int);
          else other.push(c.stress_int);
        }
        const a = avg(after);
        const b = avg(other);
        if (a !== null && b !== null && b - a >= 0.4) {
          notices.push({
            id: 'tool-stress',
            kind: 'prediction',
            title: t('progress.journeyData.notices.toolStress.title'),
            body: t('progress.journeyData.notices.toolStress.body'),
            basis: t('progress.journeyData.notices.toolStress.basis'),
          });
        }
      }

      // Strength: tools during stressful stretches.
      if (tools.length >= 5 && nowStress !== null && nowStress >= 5) {
        notices.push({
          id: 'strength-tools',
          kind: 'strength',
          title: t('progress.journeyData.notices.strengthTools.title'),
          body: t('progress.journeyData.notices.strengthTools.body'),
          basis: t('progress.journeyData.notices.strengthTools.basis'),
        });
      }

      if (consistencyDays >= 10) {
        notices.push({
          id: 'consistency',
          kind: 'observation',
          title: t('progress.journeyData.notices.consistency.title'),
          body: t('progress.journeyData.notices.consistency.body', { count: consistencyDays }),
          basis: t('progress.journeyData.notices.consistency.basis'),
        });
      }
      if (link) {
        notices.push({
          id: 'therapist',
          kind: 'observation',
          title: t('progress.journeyData.notices.therapist.title'),
          body: t('progress.journeyData.notices.therapist.body'),
          basis: t('progress.journeyData.notices.therapist.basis'),
        });
      }
      if (notices.length === 0) {
        notices.push({
          id: 'early',
          kind: 'observation',
          title: t('progress.journeyData.notices.early.title'),
          body: t('progress.journeyData.notices.early.body'),
          basis: t('progress.journeyData.notices.early.basis'),
        });
      }

      // ---- Daily series (one point per day) for the range chart ----
      const dailyMap = new Map<string, { mood: number[]; stress: number[] }>();
      for (const c of checkIns) {
        const key = format(new Date(c.created_at), 'yyyy-MM-dd');
        const entry = dailyMap.get(key) ?? { mood: [], stress: [] };
        if (typeof c.mood_int === 'number') entry.mood.push(c.mood_int);
        if (typeof c.stress_int === 'number') entry.stress.push(c.stress_int);
        dailyMap.set(key, entry);
      }
      const daily: DailyPoint[] = [...dailyMap.entries()]
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([date, v]) => ({ date, mood: avg(v.mood), stress: avg(v.stress) }));

      // ---- Track progress ----
      const totalsByTrack = new Map<string, number>();
      for (const m of moduleRows) {
        if (!m?.track_id) continue;
        totalsByTrack.set(m.track_id, (totalsByTrack.get(m.track_id) ?? 0) + 1);
      }
      const doneByTrack = new Map<string, number>();
      for (const c of completionRows) {
        const tid = c?.modules?.track_id;
        if (!tid) continue;
        doneByTrack.set(tid, (doneByTrack.get(tid) ?? 0) + 1);
      }
      const trackProgress: TrackProgressItem[] = trackRows
        .map((r) => ({
          trackId: r.track_id,
          name: r.tracks?.name ?? t('progress.journeyData.guidedTrackFallback'),
          completed: doneByTrack.get(r.track_id) ?? 0,
          total: totalsByTrack.get(r.track_id) ?? 0,
          active: !!r.is_active,
        }))
        .filter((t) => t.total > 0)
        .sort((a, b) => Number(b.active) - Number(a.active) || b.completed - a.completed);

      // ---- Wins: specific, concrete, no numbers-for-numbers' sake ----
      const wins: WinItem[] = [];
      const last30CheckIns = checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 30));
      if (last30CheckIns.length > 0) {
        wins.push({
          id: 'showed-up',
          text: t('progress.journeyData.wins.showedUp', { count: consistencyDays }),
        });
      }
      if (recentReflections > 0) {
        wins.push({
          id: 'reflected',
          text: t('progress.journeyData.wins.reflected', { count: recentReflections }),
        });
      }
      if (recentTools > 0) {
        wins.push({
          id: 'tools',
          text: t('progress.journeyData.wins.tools', { count: recentTools }),
        });
      }
      const completedModulesRecently = completionRows.length;
      if (completedModulesRecently > 0) {
        wins.push({
          id: 'modules',
          text: t('progress.journeyData.wins.modules', { count: completedModulesRecently }),
        });
      }
      if (spirals.some((s) => s.state_stabilised)) {
        wins.push({ id: 'settled', text: t('progress.journeyData.wins.settled') });
      }
      if (longestRun >= 3) {
        wins.push({ id: 'run', text: t('progress.journeyData.wins.run', { count: longestRun }) });
      }


      return {
        joinedAt,
        firstCheckInAt: hasAnyCheckIn ? firstCheckInAt.toISOString() : null,
        daysSinceJoin,
        hasEnough,
        hasAnyCheckIn,
        nowMood,
        baseMood,
        nowStress,
        baseStress,
        trends,
        wheel,
        wheelReady,
        wheelGrown,
        weekStreak,
        longestRun,
        recoveryStart,
        recoveryNow,
        recoveryFaster,
        events,
        milestones,
        comparisons,
        becoming,
        notices,
        daily,
        trackProgress,
        wins,
        therapistLinkId: link?.id ?? null,
      };
    },
  });
}
