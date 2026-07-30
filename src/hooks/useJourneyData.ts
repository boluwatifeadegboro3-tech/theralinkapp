import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { differenceInDays, format, subDays, subMonths } from 'date-fns';

export interface TrendItem {
  key: string;
  label: string;
  direction: 'up' | 'down' | 'flat';
  good: boolean;
  percent: number | null;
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

export interface SnapshotItem {
  label: string;
  mood: number | null;
  stress: number | null;
  checkIns: number;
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

  return useQuery({
    queryKey: ['journey-data', user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const [checkInsRes, reflectionsRes, toolsRes, spiralsRes, dimsRes, linkRes, profileRes] =
        await Promise.all([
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
            .select('id, created_at')
            .eq('client_user_id', user.id)
            .eq('status', 'active')
            .order('created_at', { ascending: true })
            .limit(1),
          supabase.from('profiles').select('created_at, nickname').eq('id', user.id).maybeSingle(),
        ]);

      const checkIns = (checkInsRes.data ?? []) as any[];
      const reflections = (reflectionsRes.data ?? []) as any[];
      const tools = (toolsRes.data ?? []) as any[];
      const spirals = (spiralsRes.data ?? []) as any[];
      const dims = ((dimsRes as any)?.data ?? []) as any[];
      const link = ((linkRes.data ?? []) as any[])[0] ?? null;
      const profile = (profileRes.data ?? null) as any;

      const joinedAt = profile?.created_at ?? checkIns[0]?.created_at ?? new Date().toISOString();
      const daysSinceJoin = Math.max(0, differenceInDays(new Date(), new Date(joinedAt)));

      // Baseline = first 14 days of check-ins. Now = last 14 days.
      const joinDate = new Date(joinedAt);
      const baselineCutoff = new Date(joinDate.getTime() + 14 * 86400000);
      const baseline = checkIns.filter((c) => new Date(c.created_at) <= baselineCutoff);
      const recent = checkIns.filter((c) => new Date(c.created_at) >= subDays(new Date(), 14));

      const baseMood = avg(baseline.map((c) => c.mood_int));
      const nowMood = avg(recent.map((c) => c.mood_int));
      const baseStress = avg(baseline.map((c) => c.stress_int));
      const nowStress = avg(recent.map((c) => c.stress_int));

      const hasEnough = checkIns.length >= 5 && baseline.length >= 2 && recent.length >= 1;

      // Wellbeing score out of 100.
      const moodPart = nowMood !== null ? (nowMood / 10) * 45 : 0;
      const stressPart = nowStress !== null ? ((10 - nowStress) / 10) * 30 : 0;
      const consistencyDays = new Set(
        checkIns
          .filter((c) => new Date(c.created_at) >= subDays(new Date(), 30))
          .map((c) => format(new Date(c.created_at), 'yyyy-MM-dd')),
      ).size;
      const consistencyPart = Math.min(1, consistencyDays / 20) * 15;
      const supportPart =
        Math.min(1, (tools.length + reflections.length) / 20) * 7 + (link ? 3 : 0);
      const wellbeingScore = Math.round(clamp(moodPart + stressPart + consistencyPart + supportPart));

      const baseMoodPart = baseMood !== null ? (baseMood / 10) * 45 : 0;
      const baseStressPart = baseStress !== null ? ((10 - baseStress) / 10) * 30 : 0;
      const startScore = Math.round(clamp(baseMoodPart + baseStressPart));
      const overallChange = startScore > 0 ? Math.round(((wellbeingScore - startScore) / startScore) * 100) : null;

      // Trends
      const trends: TrendItem[] = [];
      const pushTrend = (
        key: string,
        label: string,
        from: number | null,
        to: number | null,
        higherIsBetter: boolean,
        detail: string,
      ) => {
        const p = pct(from, to);
        const direction: 'up' | 'down' | 'flat' = p === null || Math.abs(p) < 3 ? 'flat' : p > 0 ? 'up' : 'down';
        const good = direction === 'flat' ? true : higherIsBetter ? direction === 'up' : direction === 'down';
        trends.push({ key, label, direction, good, percent: p === null ? null : Math.abs(p), detail });
      };
      pushTrend('mood', 'Mood', baseMood, nowMood, true, 'How you rate your days');
      pushTrend('stress', 'Stress', baseStress, nowStress, false, 'How much pressure you feel');

      const baseReflections = reflections.filter((r) => new Date(r.created_at) <= baselineCutoff).length;
      const recentReflections = reflections.filter((r) => new Date(r.created_at) >= subDays(new Date(), 14)).length;
      pushTrend('reflection', 'Reflection', baseReflections || null, recentReflections || null, true, 'How often you write things down');

      const baseTools = tools.filter((t) => new Date(t.created_at) <= baselineCutoff).length;
      const recentTools = tools.filter((t) => new Date(t.created_at) >= subDays(new Date(), 14)).length;
      pushTrend('coping', 'Coping tools', baseTools || null, recentTools || null, true, 'How often you use a tool when things get hard');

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
          title: 'Your first reflection',
          body: 'You put words to something instead of carrying it alone.',
        });
      }
      if (tools[0]) {
        events.push({
          id: 'first-tool',
          date: tools[0].created_at,
          title: 'You used your first tool',
          body: 'A hard moment, and you reached for something that helps.',
        });
      }
      // 7 day streak
      const dayKeys = [...new Set(checkIns.map((c) => format(new Date(c.created_at), 'yyyy-MM-dd')))].sort();
      let run = 1;
      let streakDate: string | null = null;
      for (let i = 1; i < dayKeys.length; i++) {
        const gap = differenceInDays(new Date(dayKeys[i]), new Date(dayKeys[i - 1]));
        run = gap === 1 ? run + 1 : 1;
        if (run === 7 && !streakDate) streakDate = dayKeys[i];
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

      // Milestones
      const milestones: MilestoneItem[] = [
        { id: 'first-reflection', title: 'First reflection', body: 'You wrote something down.', earned: reflections.length > 0 },
        { id: 'first-week', title: 'First week', body: 'Seven days of showing up.', earned: !!streakDate },
        { id: 'fifty-checkins', title: '50 check-ins', body: 'Fifty honest moments.', earned: checkIns.length >= 50 },
        { id: 'hundred-reflections', title: '100 reflections', body: 'A hundred times you chose to reflect.', earned: reflections.length >= 100 },
        { id: 'therapist', title: 'Therapy connection', body: 'You linked up with a therapist.', earned: !!link },
        { id: 'tool-user', title: 'Ten tools used', body: 'You reached for help ten times.', earned: tools.length >= 10 },
        { id: 'calmest', title: 'Calmest month yet', body: 'Your lowest stress month so far.', earned: !!(baseStress && nowStress && nowStress < baseStress) },
        { id: 'happiest', title: 'Happiest week yet', body: 'Your highest mood week so far.', earned: !!(baseMood && nowMood && nowMood > baseMood) },
      ];

      // Comparison snapshots
      const snapshotFor = (label: string, from: Date, to: Date): SnapshotItem => {
        const window = checkIns.filter((c) => {
          const d = new Date(c.created_at);
          return d >= from && d <= to;
        });
        return {
          label,
          mood: avg(window.map((c) => c.mood_int)),
          stress: avg(window.map((c) => c.stress_int)),
          checkIns: window.length,
        };
      };
      const now = new Date();
      const snapshots: SnapshotItem[] = [
        snapshotFor('When you joined', joinDate, baselineCutoff),
        snapshotFor('6 months ago', subMonths(now, 6), subMonths(now, 5)),
        snapshotFor('Last month', subMonths(now, 1), subDays(now, 7)),
        snapshotFor('Now', subDays(now, 7), now),
      ];

      // Personal insights, in plain words.
      const insights: string[] = [];
      if (hasEnough && nowMood !== null && baseMood !== null) {
        insights.push(
          nowMood > baseMood
            ? `Your days feel lighter than when you started. Back then an average day sat at ${baseMood.toFixed(1)} out of 10. Lately it's ${nowMood.toFixed(1)}.`
            : `Your mood has been heavier lately than when you started. That's information, not failure. It usually points at something worth naming.`,
        );
      }
      if (consistencyDays >= 10) {
        insights.push(`You checked in on ${consistencyDays} different days in the last month. Consistency like that is what makes patterns visible.`);
      }
      if (tools.length > 0) {
        insights.push(`You've reached for a tool ${tools.length} ${tools.length === 1 ? 'time' : 'times'}. Each one is a moment you chose to look after yourself.`);
      }
      if (link) {
        insights.push('Your therapist can see what you choose to share, so sessions start where you actually are.');
      }
      if (insights.length === 0) {
        insights.push('There is not enough history yet to see a pattern. Keep checking in and your story will fill in here.');
      }

      return {
        joinedAt,
        daysSinceJoin,
        hasEnough,
        wellbeingScore,
        startScore,
        overallChange,
        nowMood,
        baseMood,
        nowStress,
        baseStress,
        trends,
        wheel,
        recoveryStart,
        recoveryNow,
        recoveryFaster,
        events,
        milestones,
        snapshots,
        insights,
        totals: {
          checkIns: checkIns.length,
          reflections: reflections.length,
          tools: tools.length,
          days: daysSinceJoin,
        },
      };
    },
  });
}
