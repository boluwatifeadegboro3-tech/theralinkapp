import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type StoryRange = '7d' | '30d' | '90d' | '1y';

export const STORY_RANGE_DAYS: Record<StoryRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '1y': 365,
};

export interface DayPoint {
  date: string;
  value: number | null;
}

export interface ChangeItem {
  key: string;
  label: string;
  sentence: string;
  direction: 'up' | 'down' | 'flat';
  /** Whether the direction is a good thing for this measure. */
  good: boolean;
}

export interface ThemeItem {
  theme: string;
  count: number;
  recent: number;
}

export interface HelpItem {
  label: string;
  occurrences: number;
  sentence: string;
}

export interface ProgressStory {
  hasAnyCheckIn: boolean;
  checkInCount: number;
  previousCheckInCount: number;
  /** Plain sentence answering "how have I been lately". */
  summary: string;
  daily: DayPoint[];
  changes: ChangeItem[];
  themes: ThemeItem[];
  helps: HelpItem[];
}

/** Maps a tool type to the thing a person is working through. */
const TOOL_TYPE_THEME: Record<string, string> = {
  cold_reset: 'stress',
  trigger_tracker: 'anxiety',
  urge_surfing: 'cravings',
  crisis_coping_plan: 'crisis',
  relapse_prevention: 'recovery',
  rumination_timer: 'overthinking',
  worry_scheduler: 'anxiety',
  worry_tree: 'anxiety',
  inner_critic_translator: 'self esteem',
  self_soothing_kit: 'emotional regulation',
  safe_place: 'safety',
  tipp_skill: 'emotional regulation',
  boundary_builder: 'relationships',
  communication_template_favorite: 'relationships',
  social_confidence: 'social connection',
  behavioral_activation: 'motivation',
  habit_tracker: 'routine',
  micro_goals: 'motivation',
  change_readiness: 'motivation',
  session_prep: 'therapy prep',
  weekly_reflection: 'reflection',
  focus_block: 'focus',
  focus_path: 'focus',
  moment_ground_complete: 'grounding',
  moment_low: 'low mood',
  focus_action: 'focus',
};

/** A readable name for a tool entry, used in "what helps you". */
function toolLabel(toolType: string, entry: any): string {
  const explicit = entry?.step_title ?? entry?.title ?? entry?.name;
  if (typeof explicit === 'string' && explicit.trim() && explicit.length < 60) return explicit.trim();
  const words = toolType.replace(/[_-]+/g, ' ').trim();
  // moment_numb -> "the numb moment", so the sentence reads naturally.
  if (toolType.startsWith('moment_')) return `the ${words.replace(/^moment /, '')} moment`;
  return words;
}

function localDate(d: Date) {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function mean(values: number[]): number | null {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** The measures we compare, and whether going up is a good thing. */
const MEASURES: { key: 'mood' | 'stress' | 'sleep' | 'energy'; column: string; label: string; upIsGood: boolean }[] = [
  { key: 'mood', column: 'mood_int', label: 'Mood', upIsGood: true },
  { key: 'stress', column: 'stress_int', label: 'Stress', upIsGood: false },
  { key: 'sleep', column: 'sleep_quality_int', label: 'Sleep', upIsGood: true },
  { key: 'energy', column: 'energy_level_int', label: 'Energy', upIsGood: true },
];

const PERIOD_WORD: Record<StoryRange, string> = {
  '7d': 'the week before',
  '30d': 'the month before',
  '90d': 'the three months before',
  '1y': 'the year before',
};

/**
 * One read of everything a person has logged, turned into the four things the
 * Progress page answers: how they have been, what is changing, what they keep
 * coming back to, and what seems to help. Every sentence here is built from
 * the person's own entries and compared only against their own earlier period.
 */
export function useProgressStory(range: StoryRange) {
  const { user } = useAuth();

  return useQuery<ProgressStory>({
    queryKey: ['progress-story', user?.id, range],
    enabled: !!user?.id,
    staleTime: 60_000,
    queryFn: async () => {
      const days = STORY_RANGE_DAYS[range];
      const now = new Date();
      const start = new Date(now);
      start.setDate(start.getDate() - (days - 1));
      start.setHours(0, 0, 0, 0);
      const prevStart = new Date(start);
      prevStart.setDate(prevStart.getDate() - days);

      const [checkInsRes, toolsRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select('created_at, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags')
          .eq('user_id', user!.id)
          .gte('created_at', prevStart.toISOString())
          .order('created_at', { ascending: true })
          .limit(1000),
        supabase
          .from('user_tool_entries')
          .select('tool_type, entry_data, created_at')
          .eq('user_id', user!.id)
          .gte('created_at', prevStart.toISOString())
          .order('created_at', { ascending: true })
          .limit(500),
      ]);

      const rows = (checkInsRes.data as any[]) ?? [];
      const tools = (toolsRes.data as any[]) ?? [];
      const startIso = start.toISOString();
      const current = rows.filter((r) => r.created_at >= startIso);
      const previous = rows.filter((r) => r.created_at < startIso);

      if (rows.length === 0) {
        const { count } = await supabase
          .from('check_ins')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user!.id);
        return {
          hasAnyCheckIn: (count ?? 0) > 0,
          checkInCount: 0,
          previousCheckInCount: 0,
          summary: 'There are no check-ins in this period yet.',
          daily: [],
          changes: [],
          themes: [],
          helps: [],
        };
      }

      // --- 1. How have you been lately -------------------------------------
      const dayBuckets = new Map<string, number[]>();
      for (const r of current) {
        if (r.mood_int == null) continue;
        const key = localDate(new Date(r.created_at));
        dayBuckets.set(key, [...(dayBuckets.get(key) ?? []), r.mood_int]);
      }
      const daily: DayPoint[] = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const key = localDate(d);
        const vals = dayBuckets.get(key);
        daily.push({ date: key, value: vals ? Number((mean(vals) as number).toFixed(1)) : null });
      }

      const moodNow = mean(current.map((r) => r.mood_int).filter((v): v is number => v != null));
      const moodThen = mean(previous.map((r) => r.mood_int).filter((v): v is number => v != null));

      let summary: string;
      if (current.length < 3) {
        summary = `You've checked in ${current.length} ${current.length === 1 ? 'time' : 'times'} in this period. A few more and a picture starts to form.`;
      } else if (moodNow == null) {
        summary = `You've checked in ${current.length} times in this period.`;
      } else {
        const band = moodNow >= 7 ? 'mostly steady' : moodNow >= 5 ? 'up and down' : 'a heavier stretch';
        const shift =
          moodThen == null
            ? ''
            : moodNow - moodThen >= 0.5
              ? ' It looks a little lighter than before.'
              : moodThen - moodNow >= 0.5
                ? ' It looks heavier than it did before.'
                : ' It looks broadly similar to before.';
        summary = `Across ${current.length} check-ins, this has been ${band} for you.${shift}`;
      }

      // --- 2. What's changing ----------------------------------------------
      const changes: ChangeItem[] = [];
      for (const m of MEASURES) {
        const nowVals = current.map((r) => r[m.column]).filter((v: any): v is number => v != null);
        const thenVals = previous.map((r) => r[m.column]).filter((v: any): v is number => v != null);
        if (nowVals.length < 3 || thenVals.length < 3) continue;
        const a = mean(nowVals) as number;
        const b = mean(thenVals) as number;
        const diff = a - b;
        const direction = Math.abs(diff) < 0.4 ? 'flat' : diff > 0 ? 'up' : 'down';
        const good = direction === 'flat' ? true : (direction === 'up') === m.upIsGood;
        const word =
          direction === 'flat'
            ? 'is holding about the same as'
            : direction === 'up'
              ? 'is higher than'
              : 'is lower than';
        changes.push({
          key: m.key,
          label: m.label,
          direction,
          good,
          sentence: `${m.label} ${word} ${PERIOD_WORD[range]}.`,
        });
      }

      // --- 3. What you keep coming back to ---------------------------------
      const recentSince = new Date(now);
      recentSince.setDate(recentSince.getDate() - 14);
      const recentIso = recentSince.toISOString();
      const themeCounts = new Map<string, ThemeItem>();
      const bump = (raw: unknown, createdAt: string) => {
        if (typeof raw !== 'string') return;
        const theme = raw.replace(/[_-]+/g, ' ').trim().toLowerCase();
        if (!theme || theme.length > 40) return;
        const entry = themeCounts.get(theme) ?? { theme, count: 0, recent: 0 };
        entry.count += 1;
        if (createdAt >= recentIso) entry.recent += 1;
        themeCounts.set(theme, entry);
      };
      for (const r of current) {
        for (const tag of Array.isArray(r.feeling_tags) ? r.feeling_tags : []) bump(tag, r.created_at);
      }
      for (const r of tools) {
        if (r.created_at < startIso) continue;
        const data = r.entry_data ?? {};
        for (const tag of Array.isArray(data.feeling_tags) ? data.feeling_tags : []) bump(tag, r.created_at);
        bump(data.theme, r.created_at);
        bump(data.focus_area, r.created_at);
        bump(TOOL_TYPE_THEME[r.tool_type], r.created_at);
      }
      const themes = [...themeCounts.values()].sort((a, b) => b.count - a.count).slice(0, 6);

      // --- 4. What helps you ------------------------------------------------
      // For each tool or action, look at the next check-in within a day and
      // see whether mood sat above this person's own average. Cautious by
      // design: it needs at least three occurrences before it is shown.
      const baseline = mean(rows.map((r) => r.mood_int).filter((v): v is number => v != null));
      const moodEvents = rows
        .filter((r) => r.mood_int != null)
        .map((r) => ({ at: new Date(r.created_at).getTime(), mood: r.mood_int as number }));
      const helpCounts = new Map<string, { label: string; lifted: number; total: number }>();
      if (baseline != null) {
        for (const r of tools) {
          const label = toolLabel(r.tool_type, r.entry_data ?? {});
          const at = new Date(r.created_at).getTime();
          const after = moodEvents.find((m) => m.at > at && m.at - at <= 24 * 3600 * 1000);
          if (!after) continue;
          const entry = helpCounts.get(label) ?? { label, lifted: 0, total: 0 };
          entry.total += 1;
          if (after.mood > baseline) entry.lifted += 1;
          helpCounts.set(label, entry);
        }
      }
      const helps: HelpItem[] = [...helpCounts.values()]
        .filter((h) => h.total >= 3 && h.lifted / h.total >= 0.6)
        .sort((a, b) => b.lifted / b.total - a.lifted / a.total || b.total - a.total)
        .slice(0, 4)
        .map((h) => ({
          label: h.label,
          occurrences: h.total,
          sentence: `After ${h.label}, you've often checked in feeling a little better than usual.`,
        }));

      return {
        hasAnyCheckIn: true,
        checkInCount: current.length,
        previousCheckInCount: previous.length,
        summary,
        daily,
        changes,
        themes,
        helps,
      };
    },
  });
}
