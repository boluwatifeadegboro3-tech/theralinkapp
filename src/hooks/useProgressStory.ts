import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { flattenItemIds } from '@/lib/lifeExperiences';
import { historyEntryKind, HISTORY_KIND_LABEL, type HistoryEntryKind } from '@/lib/historyEntry';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';

export type StoryRange = '7d' | '30d' | '90d' | '1y';
export const STORY_RANGE_DAYS: Record<StoryRange, number> = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
export interface DayPoint { date: string; value: number | null; entries: number; state: 'steady' | 'mixed' | 'hard' | 'activity' | 'empty' }
export interface ChangeItem { key: string; label: string; sentence: string; direction: 'up' | 'down' | 'flat'; good: boolean }
export interface PatternItem { label: string; count: number; confidence: 'early observation' | 'pattern'; when: string | null }
export interface HelpItem { label: string; occurrences: number; status: 'helped before' | 'worth trying again' | 'not enough evidence yet'; sentence: string }
export interface JourneyItem { id: string; date: string; kind: HistoryEntryKind | 'action'; label: string; detail: string; href: string | null }
export interface ProgressStory {
  hasAnyCheckIn: boolean; checkInCount: number; previousCheckInCount: number; summary: string;
  daily: DayPoint[]; changes: ChangeItem[]; patterns: PatternItem[]; helps: HelpItem[];
  focusAreas: string[]; journey: JourneyItem[];
}

const MEASURES = [
  { key: 'mood', column: 'mood_int', label: 'Mood', upIsGood: true },
  { key: 'stress', column: 'stress_int', label: 'Stress', upIsGood: false },
  { key: 'sleep', column: 'sleep_quality_int', label: 'Sleep', upIsGood: true },
  { key: 'energy', column: 'energy_level_int', label: 'Energy', upIsGood: true },
] as const;
const PERIOD_WORD: Record<StoryRange, string> = { '7d': 'the week before', '30d': 'the month before', '90d': 'the three months before', '1y': 'the year before' };
const mean = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const dayKey = (value: Date) => `${value.getFullYear()}-${`${value.getMonth() + 1}`.padStart(2, '0')}-${`${value.getDate()}`.padStart(2, '0')}`;
const readable = (value: unknown) => typeof value === 'string' ? formatFeelingTag(value).trim() : '';

export function useProgressStory(range: StoryRange) {
  const { user } = useAuth();
  return useQuery<ProgressStory>({
    queryKey: ['progress-story', user?.id, range], enabled: !!user?.id, staleTime: 30_000,
    queryFn: async () => {
      const days = STORY_RANGE_DAYS[range];
      const now = new Date();
      const start = new Date(now); start.setDate(start.getDate() - (days - 1)); start.setHours(0, 0, 0, 0);
      const previousStart = new Date(start); previousStart.setDate(previousStart.getDate() - days);
      const [entriesRes, dimensionsRes, toolsRes, actionsRes, profileRes] = await Promise.all([
        supabase.from('check_ins').select('id, created_at, entry_type, mode, title, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, body_zones, opening_answer, one_sentence, reflection_text, reflection, additional_notes').eq('user_id', user!.id).gte('created_at', previousStart.toISOString()).order('created_at', { ascending: true }).limit(1200),
        supabase.from('check_in_dimensions').select('created_at, category, data').eq('user_id', user!.id).gte('created_at', start.toISOString()).limit(1200),
        supabase.from('user_tool_entries').select('id, tool_type, entry_data, created_at').eq('user_id', user!.id).gte('created_at', start.toISOString()).order('created_at', { ascending: false }).limit(600),
        supabase.from('action_completions' as any).select('id, action_title, focus_area, found_helpful, completed_at').eq('user_id', user!.id).gte('completed_at', start.toISOString()).order('completed_at', { ascending: false }).limit(600),
        supabase.from('profiles').select('life_experiences, custom_focus_areas').eq('id', user!.id).maybeSingle(),
      ]);
      const all = (entriesRes.data ?? []) as any[];
      const current = all.filter((row) => row.created_at >= start.toISOString());
      const previous = all.filter((row) => row.created_at < start.toISOString());
      const dimensions = (dimensionsRes.data ?? []) as any[];
      const tools = (toolsRes.data ?? []) as any[];
      const actions = (actionsRes.data ?? []) as any[];

      const byDay = new Map<string, { moods: number[]; entries: number }>();
      for (const row of current) {
        const key = dayKey(new Date(row.created_at));
        const item = byDay.get(key) ?? { moods: [], entries: 0 };
        item.entries += 1;
        if (typeof row.mood_int === 'number') item.moods.push(row.mood_int);
        byDay.set(key, item);
      }
      const daily: DayPoint[] = [];
      for (let offset = days - 1; offset >= 0; offset--) {
        const date = new Date(now); date.setDate(date.getDate() - offset);
        const key = dayKey(date); const bucket = byDay.get(key);
        const value = bucket?.moods.length ? mean(bucket.moods) : null;
        const entries = bucket?.entries ?? 0;
        const state: DayPoint['state'] = entries === 0 ? 'empty' : value == null ? 'activity' : value >= 7 ? 'steady' : value >= 5 ? 'mixed' : 'hard';
        daily.push({ date: key, value, entries, state });
      }

      const moodNow = mean(current.map((row) => row.mood_int).filter((value): value is number => typeof value === 'number'));
      const moodThen = mean(previous.map((row) => row.mood_int).filter((value): value is number => typeof value === 'number'));
      const summary = current.length < 3
        ? current.length ? `You have ${current.length} saved ${current.length === 1 ? 'entry' : 'entries'} here. A clearer picture will grow as you keep checking in.` : 'Nothing has been saved in this period yet.'
        : moodNow == null ? `You saved ${current.length} moments in this period.`
        : `${moodNow >= 7 ? 'Things have felt mostly steady' : moodNow >= 5 ? 'Your days have moved between lighter and harder moments' : 'This has been a heavier stretch'}${moodThen == null ? '.' : moodNow - moodThen >= .5 ? ', with some easing compared with before.' : moodThen - moodNow >= .5 ? ', and it has felt heavier than before.' : ', broadly similar to before.'}`;

      const changes: ChangeItem[] = MEASURES.flatMap((measure) => {
        const aValues = current.map((row) => row[measure.column]).filter((value): value is number => typeof value === 'number');
        const bValues = previous.map((row) => row[measure.column]).filter((value): value is number => typeof value === 'number');
        if (aValues.length < 3 || bValues.length < 3) return [];
        const difference = (mean(aValues) as number) - (mean(bValues) as number);
        const direction = Math.abs(difference) < .4 ? 'flat' : difference > 0 ? 'up' : 'down';
        const good = direction === 'flat' || (direction === 'up') === measure.upIsGood;
        const phrase = direction === 'flat' ? 'has stayed similar to' : good ? 'has been easing compared with' : 'has felt harder than';
        return [{ key: measure.key, label: measure.label, direction, good, sentence: `${measure.label} ${phrase} ${PERIOD_WORD[range]}.` }];
      });

      const counts = new Map<string, number>();
      // When each theme tends to show up, taken from the hour it was saved.
      const bands = new Map<string, Map<string, number>>();
      const bandOf = (iso: unknown) => {
        const hour = typeof iso === 'string' ? new Date(iso).getHours() : NaN;
        if (Number.isNaN(hour)) return null;
        if (hour < 12) return 'mornings';
        if (hour < 17) return 'afternoons';
        if (hour < 22) return 'evenings';
        return 'late at night';
      };
      const bump = (raw: unknown, at?: unknown) => {
        const value = readable(raw);
        if (!value || value.length > 50 || value === 'evening ritual') return;
        counts.set(value, (counts.get(value) ?? 0) + 1);
        const band = bandOf(at);
        if (!band) return;
        const inner = bands.get(value) ?? new Map<string, number>();
        inner.set(band, (inner.get(band) ?? 0) + 1);
        bands.set(value, inner);
      };
      for (const row of current) {
        (row.feeling_tags ?? []).forEach((item: unknown) => bump(item, row.created_at));
        (row.body_zones ?? []).forEach((item: unknown) => bump(item, row.created_at));
        (row.additional_notes?.themes ?? []).forEach((item: unknown) => bump(item, row.created_at));
        (row.additional_notes?.concerns ?? []).forEach((item: any) => bump(item?.label, row.created_at));
      }
      for (const row of dimensions) {
        (row.data?.tags ?? []).forEach((item: unknown) => bump(item, row.created_at));
        (row.data?.words ?? []).forEach((item: unknown) => bump(item, row.created_at));
      }
      for (const row of tools) {
        bump(row.entry_data?.theme, row.created_at);
        bump(row.entry_data?.focus_area, row.created_at);
        bump(row.entry_data?.emotion, row.created_at);
      }
      const patterns: PatternItem[] = [...counts.entries()].filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, count]) => {
        const inner = [...(bands.get(label)?.entries() ?? [])].sort((a, b) => b[1] - a[1]);
        const top = inner[0];
        // Only claim a time of day when most of the mentions actually cluster there.
        const when = top && top[1] >= 2 && top[1] / count >= 0.6 ? top[0] : null;
        return { label, count, confidence: count >= 3 ? 'pattern' as const : 'early observation' as const, when };
      });

      const actionGroups = new Map<string, { total: number; helpful: number }>();
      for (const action of actions) {
        const label = String(action.action_title || 'An action');
        const item = actionGroups.get(label) ?? { total: 0, helpful: 0 };
        item.total += 1; if (action.found_helpful === true) item.helpful += 1; actionGroups.set(label, item);
      }
      const helps = [...actionGroups.entries()].sort((a, b) => b[1].helpful - a[1].helpful || b[1].total - a[1].total).slice(0, 6).map(([label, value]) => {
        const ratio = value.helpful / value.total;
        const status: HelpItem['status'] = value.total >= 3 && ratio >= .6 ? 'helped before' : value.helpful > 0 ? 'worth trying again' : 'not enough evidence yet';
        return { label, occurrences: value.total, status, sentence: status === 'helped before' ? `You have marked ${label} helpful more than once.` : status === 'worth trying again' ? `${label} helped at least once.` : `You tried ${label}; Theralink is still learning how it fits.` };
      });

      const profile = profileRes.data as any;
      const focusAreas = [...flattenItemIds(profile?.life_experiences), ...((profile?.custom_focus_areas as string[] | null) ?? [])].map(readable).filter(Boolean);
      const entryJourney: JourneyItem[] = current.slice().reverse().slice(0, 24).map((row) => { const kind = historyEntryKind(row); return { id: row.id, date: row.created_at, kind, label: row.title || HISTORY_KIND_LABEL[kind], detail: cleanDetail(row.opening_answer || row.reflection_text || row.reflection || row.one_sentence), href: `/journal/entry/${row.id}` }; });
      const actionJourney: JourneyItem[] = actions.slice(0, 12).map((row) => ({ id: `action-${row.id}`, date: row.completed_at, kind: 'action', label: row.action_title, detail: row.found_helpful === true ? 'Marked helpful' : row.found_helpful === false ? 'Did not feel different' : 'Completed', href: null }));
      const journey = [...entryJourney, ...actionJourney].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);

      return { hasAnyCheckIn: all.length > 0, checkInCount: current.length, previousCheckInCount: previous.length, summary, daily, changes, patterns, helps, focusAreas, journey };
    },
  });
}

function cleanDetail(value: unknown) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 110) : '';
}