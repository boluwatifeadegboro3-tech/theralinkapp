import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { differenceInDays, format, subDays, subMonths } from 'date-fns';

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

export interface YearReport {
  daysShownUp: number;
  reflections: number;
  hardMoments: number;
  tools: number;
  moodChange: number | null;
  milestones: number;
}

/** One point per day, used by the range chart. */
export interface DailyPoint {
  date: string; // yyyy-MM-dd
  mood: number | null;
  stress: number | null;
}

/** A labelled snapshot of a period, used by the Compare block. */
export interface SnapshotItem {
  key: string;
  label: string;
  mood: number | null;
  stress: number | null;
  checkIns: number;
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


const DIM_LABELS: Record<string, string> = {
  anxiety: 'Anxiety',
  stress: 'Stress',
  mood: 'Mood',
  emotional_regulation: 'Calm',
  confidence: 'Confidence',
  self_esteem: 'Self-esteem',
  motivation: 'Motivation',
  energy: 'Energy',
  sleep: 'Sleep',
  social_connection: 'Social',
  burnout: 'Burnout',
  overthinking: 'Overthinking',
  relationships: 'Relationships',
  work_study_stress: 'Work / study',
  recovery: 'Recovery',
  coping_usage: 'Coping tools',
  reflection_consistency: 'Reflection',
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const pct = (from: number | null, to: number | null) => {
  if (from === null || to === null || from === 0) return null;
  return Math.round(((to - from) / from) * 100);
};
const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export function useJourneyData() {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  // Everything on the Progress page must move with every check-in.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`journey-check-ins:${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'check_ins', filter: `user_id=eq.${user.id}` },
        () => { void queryClient.invalidateQueries({ queryKey: ['journey-data', user.id] }); },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id, queryClient]);

  return useQuery({
    queryKey: ['journey-data', user?.id],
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


      // Wellbeing score out of 100.
      const scoreFor = (mood: number | null, stress: number | null, days: number, support: number) => {
        const moodPart = mood !== null ? (mood / 10) * 45 : 0;
        const stressPart = stress !== null ? ((10 - stress) / 10) * 30 : 0;
        const consistencyPart = Math.min(1, days / 20) * 15;
        return Math.round(clamp(moodPart + stressPart + consistencyPart + support));
      };
      const dayKeySet = (rows: any[]) =>
        new Set(rows.map((c) => format(new Date(c.created_at), 'yyyy-MM-dd'))).size;

      const consistencyDays = dayKeySet(
        checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 30)),
      );
      const supportPart =
        Math.min(1, (tools.length + reflections.length) / 20) * 7 + (link ? 3 : 0);
      const wellbeingScore = scoreFor(nowMood, nowStress, consistencyDays, supportPart);
      const startScore = scoreFor(baseMood, baseStress, dayKeySet(baseline), 0);

      // Last month window (30 to 60 days ago) for a second comparison.
      const prevMonthRows = checkIns.filter((c) => {
        const d = new Date(c.created_at);
        return d >= subDays(new Date(), 60) && d < subDays(new Date(), 30);
      });
      const prevMonthScore = prevMonthRows.length
        ? scoreFor(
            avg(prevMonthRows.map((c) => c.mood_int)),
            avg(prevMonthRows.map((c) => c.stress_int)),
            dayKeySet(prevMonthRows),
            0,
          )
        : null;

      const scoreSinceJoin = hasEnough && startScore > 0 ? wellbeingScore - startScore : null;
      const scoreVsLastMonth = prevMonthScore !== null ? wellbeingScore - prevMonthScore : null;
      const overallChange =
        hasEnough && startScore > 0
          ? Math.round(((wellbeingScore - startScore) / startScore) * 100)
          : null;

      let scoreMessage = 'Your score starts building after your first check-in.';
      if (hasAnyCheckIn && !hasEnough) {
        scoreMessage = 'Early days. Keep checking in and this will start showing movement.';
      } else if (scoreSinceJoin !== null && scoreSinceJoin > 1) {
        scoreMessage = `+${scoreSinceJoin} since your first check-ins. You're moving in the right direction.`;
      } else if (scoreSinceJoin !== null && scoreSinceJoin < -1) {
        scoreMessage = `${scoreSinceJoin} since your first check-ins. Heavier stretches happen, and noticing them is the useful part.`;
      } else if (scoreVsLastMonth !== null && scoreVsLastMonth > 1) {
        scoreMessage = `Higher than last month, by ${scoreVsLastMonth} points.`;
      } else if (hasEnough) {
        scoreMessage = 'Holding close to where you started. Steady is its own kind of progress.';
      }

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
      pushTrend('mood', 'Mood', baseMood, nowMood, true, 'How you rate your days, compared with your first two weeks', {
        better: 'Mood improving',
        worse: 'Mood dipping',
        flat: 'Mood holding steady',
      });
      pushTrend('stress', 'Stress', baseStress, nowStress, false, 'How much pressure you report, compared with your first two weeks', {
        better: 'Stress reducing',
        worse: 'Stress rising',
        flat: 'Stress holding steady',
      });

      const baseReflections = reflections.filter((r) => new Date(r.created_at) <= baselineCutoff).length;
      const recentReflections = reflections.filter((r) => new Date(r.created_at) >= subDays(new Date(), 14)).length;
      pushTrend('reflection', 'Reflection', baseReflections || null, recentReflections || null, true, 'How often you write things down, last 14 days vs your first two weeks', {
        better: 'Reflection becoming more consistent',
        worse: 'Reflecting less often',
        flat: 'Reflection holding steady',
      });

      const baseTools = tools.filter((t) => new Date(t.created_at) <= baselineCutoff).length;
      const recentTools = tools.filter((t) => new Date(t.created_at) >= subDays(new Date(), 14)).length;
      pushTrend('coping', 'Coping tools', baseTools || null, recentTools || null, true, 'How often you reach for a tool when things get hard', {
        better: 'Coping skills increasing',
        worse: 'Using tools less often',
        flat: 'Tool use holding steady',
      });

      for (const d of dims) {
        const label = DIM_LABELS[d.dimension] ?? d.dimension;
        if (trends.some((t) => t.label === label)) continue;
        const dir = d.direction === 'improving' ? 'up' : d.direction === 'worsening' ? 'down' : 'flat';
        trends.push({
          key: `dim-${d.dimension}`,
          label,
          direction: dir as any,
          good: dir !== 'down',
          percent: null,
          phrase: dir === 'up' ? `${label} improving` : dir === 'down' ? `${label} needs attention` : `${label} holding steady`,
          detail: 'Based on what you have shared',
        });
      }

      // Wellbeing wheel
      const wheel: WheelPoint[] = dims.length
        ? dims.slice(0, 9).map((d) => ({
            key: d.dimension,
            label: DIM_LABELS[d.dimension] ?? d.dimension,
            now: clamp(Number(d.status_score) || 0),
            start: clamp((Number(d.status_score) || 0) - (d.direction === 'improving' ? 12 : d.direction === 'worsening' ? -8 : 2)),
          }))
        : [
            { key: 'mood', label: 'Mood', now: clamp((nowMood ?? 0) * 10), start: clamp((baseMood ?? 0) * 10) },
            { key: 'calm', label: 'Calm', now: clamp(100 - (nowStress ?? 0) * 10), start: clamp(100 - (baseStress ?? 0) * 10) },
            { key: 'reflection', label: 'Reflection', now: clamp(recentReflections * 12), start: clamp(baseReflections * 12) },
            { key: 'coping', label: 'Coping', now: clamp(recentTools * 12), start: clamp(baseTools * 12) },
            { key: 'consistency', label: 'Consistency', now: clamp(consistencyDays * 5), start: clamp(baseline.length * 5) },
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
        title: 'You joined Theralink',
        body: 'The first step. You decided to pay attention to how you feel.',
      });
      if (checkIns[0]) {
        events.push({
          id: 'first-checkin',
          date: checkIns[0].created_at,
          title: 'Your first check-in',
          body: `You said how you felt for the first time. Mood ${checkIns[0].mood_int}/10.`,
        });
      }
      if (reflections[0]) {
        events.push({
          id: 'first-reflection',
          date: reflections[0].created_at,
          title: 'You put your thoughts into words',
          body: 'Your first reflection. You named something instead of carrying it alone.',
        });
      }
      if (tools[0]) {
        events.push({
          id: 'first-tool',
          date: tools[0].created_at,
          title: 'You reached for support',
          body: 'A hard moment, and you chose something that helps.',
        });
      }
      if (streakDate) {
        events.push({
          id: 'streak7',
          date: new Date(streakDate).toISOString(),
          title: 'Seven days in a row',
          body: 'Showing up became a habit, not an effort.',
        });
      }
      if (link) {
        events.push({
          id: 'therapist',
          date: link.created_at,
          title: 'You connected with a therapist',
          body: 'Your reflections now travel with you into your sessions.',
        });
      }
      if (hasEnough && nowMood !== null && baseMood !== null && nowMood > baseMood + 0.5) {
        events.push({
          id: 'mood-up',
          date: new Date().toISOString(),
          title: 'Your mood is lifting',
          body: `Your average day went from ${baseMood.toFixed(1)} to ${nowMood.toFixed(1)} out of 10.`,
        });
      }
      if (hasEnough && nowStress !== null && baseStress !== null && nowStress < baseStress - 0.5) {
        events.push({
          id: 'stress-down',
          date: new Date().toISOString(),
          title: 'Stress is easing',
          body: `From ${baseStress.toFixed(1)} down to ${nowStress.toFixed(1)} out of 10.`,
        });
      }
      events.sort((a, b) => (a.date < b.date ? -1 : 1));

      // Milestones, in human words.
      const milestones: MilestoneItem[] = [
        {
          id: 'first-reflection',
          title: 'You found the words',
          body: 'You put your thoughts into writing for the first time.',
          earned: reflections.length > 0,
        },
        {
          id: 'first-week',
          title: 'A full week of showing up',
          body: 'Seven days in a row of paying attention to yourself.',
          earned: !!streakDate,
        },
        {
          id: 'fifty-checkins',
          title: 'Fifty honest moments',
          body: 'Fifty times you told the truth about how you felt.',
          earned: checkIns.length >= 50,
        },
        {
          id: 'hundred-reflections',
          title: 'A hundred reflections',
          body: 'A hundred times you chose to think it through.',
          earned: reflections.length >= 100,
        },
        {
          id: 'therapist',
          title: 'You let someone in',
          body: 'You connected your journey with a therapist.',
          earned: !!link,
        },
        {
          id: 'tool-user',
          title: 'Ten moments of self-care',
          body: 'Ten times you chose to look after yourself.',
          earned: tools.length >= 10,
        },
        {
          id: 'calmest',
          title: 'Lighter than before',
          body: 'Your stress is lower now than when you started.',
          earned: !!(baseStress && nowStress && nowStress < baseStress),
        },
        {
          id: 'happiest',
          title: 'Brighter than before',
          body: 'Your mood is higher now than when you started.',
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
        const fmt = (n: number | null) => (n === null ? 'no data' : Number.isInteger(n) ? String(n) : n.toFixed(1));
        let sentence: string;
        if (then === null || now === null) {
          sentence = `Not enough check-ins yet to compare ${measure.toLowerCase()}.`;
        } else if (direction === 'flat') {
          sentence = `${measure} is about the same as ${thenLabel.toLowerCase()}.`;
        } else {
          sentence = `${measure} went from ${fmt(then)} ${thenLabel.toLowerCase()} to ${fmt(now)} ${nowLabel.toLowerCase()}. ${
            good ? 'That is the direction you want.' : `${betterWhen === 'higher' ? 'Lower' : 'Higher'} than before, which is worth noticing.`
          }`;
        }
        return { key, measure, scale, betterWhen, then, now, thenLabel, nowLabel, direction, good, sentence };
      };

      const monthAgoRows = checkIns.filter((c) => {
        const d = new Date(c.created_at);
        return d >= subMonths(new Date(), 1) && d < subDays(new Date(), 7);
      });
      const lastWeekRows = checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 7));

      const comparisons: ComparisonRow[] = [
        rowFor('mood', 'Mood', 'out of 10, higher is better', 'higher', baseMood, nowMood, 'when you joined', 'now'),
        rowFor('stress', 'Stress', 'out of 10, lower is better', 'lower', baseStress, nowStress, 'when you joined', 'now'),
        rowFor(
          'checkins',
          'Check-ins',
          'days you showed up',
          'higher',
          monthAgoRows.length || null,
          lastWeekRows.length || null,
          'earlier this month',
          'in the last 7 days',
        ),
        rowFor(
          'reflections',
          'Reflections written',
          'entries in the period',
          'higher',
          baseReflections || null,
          recentReflections || null,
          'in your first two weeks',
          'in the last 14 days',
        ),
      ];

      // Who you're becoming. No numbers, only supported statements.
      const becoming: string[] = [];
      if (checkIns.length >= 10) becoming.push("You're becoming more self-aware.");
      if (tools.length >= 5) becoming.push('You pause and reach for something that helps before things escalate.');
      if (link) becoming.push("You're asking for help sooner.");
      if (recoveryFaster !== null && recoveryFaster > 5) becoming.push("You're recovering from difficult days faster.");
      if (weekStreak >= 3 || longestRun >= 7) becoming.push("You're building habits that support your wellbeing.");
      if (reflections.length >= 5) becoming.push("You're putting feelings into words instead of carrying them silently.");
      if (nowStress !== null && baseStress !== null && nowStress < baseStress) {
        becoming.push("You're carrying less pressure than you used to.");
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
            title: 'Pattern detected',
            body: `Your mood tends to lift after you write a reflection. On those days you rate your mood around ${a.toFixed(1)}, compared with ${b.toFixed(1)} otherwise.`,
            basis: 'Based on your reflections and the check-ins around them.',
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
            title: 'What usually helps you',
            body: 'The day after you use a grounding or calming tool, your stress is usually lower. It is a reliable move for you.',
            basis: 'Based on your tool use and the next day check-in.',
          });
        }
      }

      // Strength: tools during stressful stretches.
      if (tools.length >= 5 && nowStress !== null && nowStress >= 5) {
        notices.push({
          id: 'strength-tools',
          kind: 'strength',
          title: 'Your biggest strength',
          body: 'You keep using coping tools even during stressful weeks. Most people stop exactly when they need them most.',
          basis: 'Based on your tool use during your higher-stress days.',
        });
      }

      if (consistencyDays >= 10) {
        notices.push({
          id: 'consistency',
          kind: 'observation',
          title: 'You show up',
          body: `You checked in on ${consistencyDays} different days in the last month. That consistency is what makes patterns visible in the first place.`,
          basis: 'Based on your check-ins in the last 30 days.',
        });
      }
      if (link) {
        notices.push({
          id: 'therapist',
          kind: 'observation',
          title: 'You are not doing this alone',
          body: 'Your therapist sees what you choose to share, so sessions start where you actually are.',
          basis: 'Based on your therapist connection.',
        });
      }
      if (notices.length === 0) {
        notices.push({
          id: 'early',
          kind: 'observation',
          title: 'Your story is still forming',
          body: 'There is not enough history yet to see a pattern. A few more check-ins and this section starts filling in on its own.',
          basis: 'Based on the data you have shared so far.',
        });
      }

      // The single standout insight at the top of the page.
      let headline: string;
      if (!hasAnyCheckIn) {
        headline = 'Your journey starts with your first check-in. Everything here builds from there.';
      } else if (weekStreak >= 4) {
        headline = `You've checked in ${weekStreak} weeks in a row.`;
      } else if (baseStress !== null && nowStress !== null && baseStress - nowStress >= 0.5) {
        headline = `Your stress is down ${Math.round(((baseStress - nowStress) / baseStress) * 100)}% since your first check-ins.`;
      } else if (recoveryFaster !== null && recoveryFaster > 10) {
        headline = `You're settling after hard moments about ${recoveryFaster}% faster than when you started.`;
      } else if (baseMood !== null && nowMood !== null && nowMood - baseMood >= 0.5) {
        headline = `Your average day has lifted from ${baseMood.toFixed(1)} to ${nowMood.toFixed(1)} out of 10.`;
      } else if (longestRun >= 7) {
        headline = `You've shown up ${longestRun} days in a row at your most consistent.`;
      } else if (tools.length >= 5) {
        headline = `${tools.length} moments you chose to look after yourself.`;
      } else {
        headline = `${checkIns.length} check-in${checkIns.length === 1 ? '' : 's'} in. Your story is starting to take shape.`;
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

      // ---- Compare snapshots ----
      const windowRows = (fromDaysAgo: number, toDaysAgo: number) =>
        checkIns.filter((c) => {
          const d = new Date(c.created_at);
          return d >= subDays(new Date(), fromDaysAgo) && d < subDays(new Date(), toDaysAgo);
        });
      const snapshotFor = (key: string, label: string, rows: any[]): SnapshotItem => ({
        key,
        label,
        mood: avg(rows.map((c) => c.mood_int)),
        stress: avg(rows.map((c) => c.stress_int)),
        checkIns: rows.length,
      });
      const snapshots: SnapshotItem[] = [
        snapshotFor('joined', 'When you joined', baseline),
        snapshotFor('six-months', '6 months ago', windowRows(195, 165)),
        snapshotFor('last-month', 'Last month', windowRows(37, 7)),
        snapshotFor('now', 'Now', windowRows(7, -1)),
      ];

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
          name: r.tracks?.name ?? 'Guided track',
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
          text: `You checked in on ${consistencyDays} day${consistencyDays === 1 ? '' : 's'} this month.`,
        });
      }
      if (recentReflections > 0) {
        wins.push({
          id: 'reflected',
          text: `You wrote ${recentReflections} reflection${recentReflections === 1 ? '' : 's'} in the last two weeks.`,
        });
      }
      if (recentTools > 0) {
        wins.push({
          id: 'tools',
          text: `You reached for a tool ${recentTools} time${recentTools === 1 ? '' : 's'} recently instead of pushing through alone.`,
        });
      }
      const completedModulesRecently = completionRows.length;
      if (completedModulesRecently > 0) {
        wins.push({
          id: 'modules',
          text: `You've finished ${completedModulesRecently} guided-track lesson${completedModulesRecently === 1 ? '' : 's'}.`,
        });
      }
      if (spirals.some((s) => s.state_stabilised)) {
        wins.push({ id: 'settled', text: 'You brought yourself back down from a hard moment.' });
      }
      if (longestRun >= 3) {
        wins.push({ id: 'run', text: `Your longest run of showing up is ${longestRun} days in a row.` });
      }


      const yearReport: YearReport | null =
        daysSinceJoin >= 365
          ? {
              daysShownUp: dayKeys.length,
              reflections: reflections.length,
              hardMoments: spirals.length,
              tools: tools.length,
              moodChange:
                baseMood !== null && nowMood !== null ? Number((nowMood - baseMood).toFixed(1)) : null,
              milestones: milestones.filter((m) => m.earned).length,
            }
          : null;

      return {
        joinedAt,
        firstCheckInAt: hasAnyCheckIn ? firstCheckInAt.toISOString() : null,
        daysSinceJoin,
        hasEnough,
        hasAnyCheckIn,
        headline,
        wellbeingScore,
        startScore,
        scoreSinceJoin,
        scoreVsLastMonth,
        scoreMessage,
        overallChange,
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
        yearReport,
        daily,
        snapshots,
        trackProgress,
        wins,
        therapistLinkId: link?.id ?? null,

        totals: {
          checkIns: checkIns.length,
          reflections: reflections.length,
          tools: tools.length,
          days: daysSinceJoin,
          activeDays: dayKeys.length,
        },
      };
    },
  });
}
