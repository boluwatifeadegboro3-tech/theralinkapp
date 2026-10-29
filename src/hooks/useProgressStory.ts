import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { flattenItemIds, focusAreaLabel } from '@/lib/lifeExperiences';
import { historyEntryKind, historyKindLabel, type HistoryEntryKind } from '@/lib/historyEntry';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';
import { calculateStreakWithShield } from '@/lib/streakShield';

export type StoryRange = '7d' | '30d' | '90d' | '1y';
export const STORY_RANGE_DAYS: Record<StoryRange, number> = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
export interface DayPoint { date: string; value: number | null; entries: number; state: 'steady' | 'mixed' | 'hard' | 'activity' | 'empty' }
/** True when the item traces back to something the person actually named —
 * a concern, their own carrying tag, an AI-extracted memory fact from a Thera
 * chat/journal entry — as opposed to a generic single-tap mood/feeling tag or
 * a bare numeric measure. Used to keep Patterns/Going well/What's changing
 * focused on real, named content instead of generic tag noise. */
export interface ChangeItem { key: string; label: string; sentence: string; direction: 'up' | 'down' | 'flat'; good: boolean; specific: boolean }
export interface PatternOccurrence { date: string; href: string | null; note?: string }
export interface PatternItem { label: string; count: number; confidence: 'early observation' | 'pattern'; when: string | null; signal: 'notice' | 'steady' | 'early'; why: string; occurredOn: PatternOccurrence[]; relatedTo: string[]; specific: boolean }
export interface HelpItem { label: string; occurrences: number; status: 'helped before' | 'worth trying again' | 'not enough evidence yet'; sentence: string; href: string | null }
export interface JourneyItem { id: string; date: string; kind: HistoryEntryKind | 'action'; label: string; detail: string; href: string | null }
export interface CarryingTrendItem {
  id: string; label: string; count: number; previousCount: number;
  avgMood: number | null; previousAvgMood: number | null;
  trend: 'easing' | 'harder' | 'flat' | 'new' | null; sentence: string;
}
export type TimeBand = 'mornings' | 'afternoons' | 'evenings' | 'lateAtNight';
export interface HabitImpactItem {
  id: string; label: string; startedAt: string; band: TimeBand | null;
  beforeAvg: number; afterAvg: number; beforeCount: number; afterCount: number; sentence: string;
}
export interface ProgressStory {
  hasAnyCheckIn: boolean; checkInCount: number; previousCheckInCount: number; summary: string;
  daily: DayPoint[]; changes: ChangeItem[]; patterns: PatternItem[]; goingWell: PatternItem[]; helps: HelpItem[];
  focusAreas: string[]; journey: JourneyItem[]; carryingTrends: CarryingTrendItem[]; habitImpacts: HabitImpactItem[];
  wellbeingScore: number | null; previousWellbeingScore: number | null;
  /** Dates (YYYY-MM-DD) within the selected range with a completed therapy session, for the trend chart's session markers. */
  sessionDates: string[];
}

/**
 * A single 0-100 read of mood, stress (inverted), sleep and energy, each
 * normalized onto the same 1-10 scale and averaged with equal weight over
 * whichever of the four a check-in actually captured — a mood-only entry
 * still counts, it just doesn't drag sleep/energy into the average. Needs
 * at least 3 check-ins with a mood rating to avoid a score built on noise.
 *
 * mood_int/stress_int are saved already doubled onto ~2-10 (the manual
 * check-in flow picks 1-5 then ×2; converse-checkin's AI writes 1-10
 * directly). sleep_quality_int/energy_level_int are saved as the raw 1-5
 * pick with no doubling — ×2 here to match, mirroring the same correction
 * useWellbeingAreas.ts's valueFor() already applies per-area. Without it
 * this score silently understated by ~20 points on any check-in that
 * answered sleep/energy.
 */
interface WellbeingRow {
  mood_int?: number | null;
  stress_int?: number | null;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
}

// The core per-entry averaging formula here (mood/inverted-stress/sleep×2/
// energy×2, 1-10 -> 0-100 scaling) is deliberately duplicated in
// supabase/functions/generate-weekly-recap/wellbeingScore.ts — edge
// functions can't import this client hook, so that copy is kept
// formula-identical by hand rather than factored into a shared module
// across the client/Deno boundary. src/hooks/__tests__/
// wellbeingScoreContract.test.ts asserts the two stay numerically
// identical on that shared core; it's also where the two copies'
// intentional differences (this function's relaxed 1-check-in floor vs.
// the server's 3+, and the activity/content nudge applied only here via
// applyActivityAndContentSignal()) are pinned.
export function wellbeingScoreFor(rows: WellbeingRow[]): number | null {
  const perEntry: number[] = [];
  for (const row of rows) {
    const parts: number[] = [];
    if (typeof row.mood_int === 'number') parts.push(row.mood_int);
    if (typeof row.stress_int === 'number') parts.push(11 - row.stress_int);
    if (typeof row.sleep_quality_int === 'number') parts.push(row.sleep_quality_int * 2);
    if (typeof row.energy_level_int === 'number') parts.push(row.energy_level_int * 2);
    if (parts.length) perEntry.push(parts.reduce((sum, value) => sum + value, 0) / parts.length);
  }
  // Was gated at 3+ check-ins when this was the only signal feeding the
  // score; now that applyActivityAndContentSignal() adds two independent
  // data sources on top, a single check-in is enough to show a number.
  if (perEntry.length < 1) return null;
  const avg = perEntry.reduce((sum, value) => sum + value, 0) / perEntry.length;
  return Math.round(((avg - 1) / 9) * 100);
}

export interface ActivitySignalInput {
  foundHelpful: (boolean | null)[];
  memoryFactKinds: string[];
}

const SIGNAL_MEMORY_POSITIVE_KINDS = new Set(['win', 'coping']);
const SIGNAL_MEMORY_NEGATIVE_KINDS = new Set(['worry', 'trigger']);
const SIGNAL_MIN_SAMPLES = 2;
const SIGNAL_MAX_NUDGE = 8;

/**
 * Nudges the check-in-only baseline by up to ±8 points each from two signals
 * already fetched elsewhere in this hook for Patterns/"What helps": whether
 * completed activities were self-reported as helpful (not raw completion
 * volume — a client in crisis may use grounding tools heavily, which isn't
 * itself a positive sign), and the win/coping vs. worry/trigger mix of
 * recent AI-extracted memory facts (same kind classification the
 * Patterns/Going-well section below applies). Both need at least 2 samples
 * before contributing, so a quiet period isn't swung by one data point.
 */
export function applyActivityAndContentSignal(baseScore: number | null, signal: ActivitySignalInput): number | null {
  if (baseScore === null) return null;
  let nudge = 0;

  const helpful = signal.foundHelpful.filter((v) => v === true).length;
  const notHelpful = signal.foundHelpful.filter((v) => v === false).length;
  if (helpful + notHelpful >= SIGNAL_MIN_SAMPLES) {
    nudge += (helpful / (helpful + notHelpful) - 0.5) * SIGNAL_MAX_NUDGE * 2;
  }

  let positive = 0;
  let negative = 0;
  for (const kind of signal.memoryFactKinds) {
    if (SIGNAL_MEMORY_POSITIVE_KINDS.has(kind)) positive++;
    else if (SIGNAL_MEMORY_NEGATIVE_KINDS.has(kind)) negative++;
  }
  if (positive + negative >= SIGNAL_MIN_SAMPLES) {
    nudge += (positive / (positive + negative) - 0.5) * SIGNAL_MAX_NUDGE * 2;
  }

  return Math.max(0, Math.min(100, Math.round(baseScore + nudge)));
}

const MEASURES = [
  { key: 'mood', column: 'mood_int', upIsGood: true },
  { key: 'stress', column: 'stress_int', upIsGood: false },
  { key: 'sleep', column: 'sleep_quality_int', upIsGood: true },
  { key: 'energy', column: 'energy_level_int', upIsGood: true },
] as const;
const mean = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const dayKey = (value: Date) => `${value.getFullYear()}-${`${value.getMonth() + 1}`.padStart(2, '0')}-${`${value.getDate()}`.padStart(2, '0')}`;

/**
 * action_completions.route is whatever the client stored at completion
 * time. Every /moments/<slug> URL in this app uses hyphens, but at least
 * one completion path (cant_sleep) stored the underscore-separated
 * internal moment id instead, 404ing on "Do it again". A migration exists
 * to repair already-stored rows, but normalizing here too means a stale
 * route can never surface a dead link regardless of whether — or when —
 * that migration has actually run against the live database.
 */
function normalizeActionRoute(route: string | null): string | null {
  if (!route) return null;
  return route.startsWith('/moments/') ? `/moments/${route.slice('/moments/'.length).replace(/_/g, '-')}` : route;
}

export function useProgressStory(range: StoryRange) {
  const { user } = useAuth();
  const { t, i18n } = useTranslation('dashboard');
  const readable = (value: unknown) => typeof value === 'string' ? formatFeelingTag(t, value).trim() : '';
  return useQuery<ProgressStory>({
    queryKey: ['progress-story', user?.id, range, i18n.language], enabled: !!user?.id, staleTime: 30_000,
    queryFn: async () => {
      const days = STORY_RANGE_DAYS[range];
      const now = new Date();
      const start = new Date(now); start.setDate(start.getDate() - (days - 1)); start.setHours(0, 0, 0, 0);
      const previousStart = new Date(start); previousStart.setDate(previousStart.getDate() - days);
      // The habit-impact comparison below ("better mornings since you
      // started X") needs its own before/after window independent of the
      // range tabs — a habit started 90 days ago shouldn't lose its
      // before-data just because someone's looking at the 7-day view — and
      // habit_tracker writes a brand-new user_tool_entries row on every
      // single toggle (never updates one in place), so finding when a habit
      // was first added means scanning every row in that window, not just
      // the latest.
      const HABIT_LOOKBACK_DAYS = 120;
      const habitLookbackStart = new Date(now); habitLookbackStart.setDate(habitLookbackStart.getDate() - HABIT_LOOKBACK_DAYS);
      const [entriesRes, dimensionsRes, toolsRes, actionsRes, profileRes, habitEntriesRes, habitMoodRes, memoryFactsRes, previousActionsRes, previousMemoryFactsRes, patternMemoryFactsRes, therapistClientsRes] = await Promise.all([
        supabase.from('check_ins').select('id, created_at, entry_type, mode, title, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, opening_answer, one_sentence, reflection_text, reflection, additional_notes, carrying_tag').eq('user_id', user!.id).gte('created_at', previousStart.toISOString()).order('created_at', { ascending: true }).limit(1200),
        supabase.from('check_in_dimensions').select('created_at, category, data').eq('user_id', user!.id).gte('created_at', start.toISOString()).limit(1200),
        supabase.from('user_tool_entries').select('id, tool_type, entry_data, created_at').eq('user_id', user!.id).gte('created_at', start.toISOString()).order('created_at', { ascending: false }).limit(600),
        supabase.from('action_completions' as any).select('id, action_title, action_source, focus_area, found_helpful, completed_at, route').eq('user_id', user!.id).gte('completed_at', start.toISOString()).order('completed_at', { ascending: false }).limit(600),
        supabase.from('profiles').select('life_experiences, custom_focus_areas, focus_area_context').eq('id', user!.id).maybeSingle(),
        supabase.from('user_tool_entries').select('entry_data, created_at').eq('user_id', user!.id).eq('tool_type', 'habit_tracker').gte('created_at', habitLookbackStart.toISOString()).order('created_at', { ascending: true }).limit(500),
        supabase.from('check_ins').select('created_at, mood_int').eq('user_id', user!.id).gte('created_at', habitLookbackStart.toISOString()).order('created_at', { ascending: true }).limit(1200),
        // Thera conversations, journal entries and reflections all feed
        // user_memory_facts via extract-memory-facts (see src/lib/memory.ts) —
        // the one place a recurring theme from those sources is already
        // captured, independent of check-in tags. Folding it in here is what
        // lets "what keeps showing up" reflect more than just check-ins.
        supabase.from('user_memory_facts' as any).select('kind, subject, detail, meta, mention_count, last_seen_at').eq('user_id', user!.id).eq('user_forgotten', false).gte('last_seen_at', start.toISOString()).order('mention_count', { ascending: false }).limit(100),
        // Prior-period equivalents of the two rows above, scoped only to
        // what applyActivityAndContentSignal() needs — kept separate from
        // actionsRes/memoryFactsRes (current-period, used by "What helps"
        // and the journey/pattern tallies below) so widening the window
        // for the previous-period score can't silently leak prior-period
        // rows into those current-period-only computations.
        supabase.from('action_completions' as any).select('found_helpful').eq('user_id', user!.id).gte('completed_at', previousStart.toISOString()).lt('completed_at', start.toISOString()).limit(600),
        supabase.from('user_memory_facts' as any).select('kind').eq('user_id', user!.id).eq('user_forgotten', false).gte('last_seen_at', previousStart.toISOString()).lt('last_seen_at', start.toISOString()).limit(100),
        // A recurring real-life fact (a relationship, a worry, a coping
        // strategy) shouldn't drop out of Patterns/Going-well just because
        // it wasn't re-mentioned inside a short display window (7d especially)
        // — it's still the realest content available. Separate, longer-
        // lookback read used only for pattern-building below; memoryFacts
        // above stays window-scoped for the wellbeing-score signal, which
        // needs a genuine current-vs-previous comparison.
        supabase.from('user_memory_facts' as any).select('kind, subject, detail, meta, mention_count, last_seen_at').eq('user_id', user!.id).eq('user_forgotten', false).gte('last_seen_at', habitLookbackStart.toISOString()).order('mention_count', { ascending: false }).limit(150),
        // A client can have more than one active therapist connection, and
        // completed-session rows key off therapist_clients.id rather than
        // this user's own id directly — fetch every active connection's id
        // first so the session-dates lookup right below can cover all of
        // them, not just the first one useLinkedTherapist() would return.
        supabase.from('therapist_clients').select('id').eq('client_user_id', user!.id).eq('status', 'active'),
      ]);
      const therapistClientIds = ((therapistClientsRes.data ?? []) as { id: string }[]).map((row) => row.id);
      // Session-day markers on the trend chart — "my mood dipped right
      // before/after a session" is exactly the kind of correlation this page
      // exists to surface, and until now nothing on it showed which days had
      // a session at all. A separate query rather than folding into the
      // batch above since it depends on therapistClientIds resolving first.
      const sessionsRes = therapistClientIds.length
        ? await supabase.from('therapist_client_video_sessions').select('scheduled_for').in('therapist_client_id', therapistClientIds).eq('status', 'completed').gte('scheduled_for', start.toISOString())
        : { data: [] as { scheduled_for: string }[] };
      const sessionDates = [...new Set((sessionsRes.data ?? []).map((row) => dayKey(new Date(row.scheduled_for))))];
      const all = (entriesRes.data ?? []) as any[];
      const current = all.filter((row) => row.created_at >= start.toISOString());
      const previous = all.filter((row) => row.created_at < start.toISOString());
      const dimensions = (dimensionsRes.data ?? []) as any[];
      const memoryFacts = (memoryFactsRes.data ?? []) as any[];
      const patternMemoryFacts = (patternMemoryFactsRes.data ?? []) as any[];
      const tools = (toolsRes.data ?? []) as any[];
      const actions = (actionsRes.data ?? []) as any[];
      const habitRows = (habitEntriesRes.data ?? []) as any[];
      const habitMoodRows = (habitMoodRes.data ?? []) as any[];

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
        ? current.length
          ? t(current.length === 1 ? 'progressStory.summary.savedEntry' : 'progressStory.summary.savedEntries', { count: current.length })
          : t('progressStory.summary.nothingSaved')
        : moodNow == null ? t('progressStory.summary.moodUnknown', { count: current.length })
        : `${
            moodNow >= 7 ? t('progressStory.summary.openerSteady')
              : moodNow >= 5 ? t('progressStory.summary.openerMixed')
              : t('progressStory.summary.openerHeavy')
          }${
            moodThen == null ? t('progressStory.summary.closerNone')
              : moodNow - moodThen >= .5 ? t('progressStory.summary.closerEasing')
              : moodThen - moodNow >= .5 ? t('progressStory.summary.closerHeavier')
              : t('progressStory.summary.closerSimilar')
          }`;

      const measureLabel = (key: (typeof MEASURES)[number]['key']) => t(`progressStory.measures.${key}`);
      const periodWord = t(`progressStory.period.${range}`);
      const measureChanges: ChangeItem[] = MEASURES.flatMap((measure) => {
        const aValues = current.map((row) => row[measure.column]).filter((value): value is number => typeof value === 'number');
        const bValues = previous.map((row) => row[measure.column]).filter((value): value is number => typeof value === 'number');
        if (aValues.length < 3 || bValues.length < 3) return [];
        const difference = (mean(aValues) as number) - (mean(bValues) as number);
        const direction = Math.abs(difference) < .4 ? 'flat' : difference > 0 ? 'up' : 'down';
        const good = direction === 'flat' || (direction === 'up') === measure.upIsGood;
        const phrase = direction === 'flat' ? t('progressStory.change.phraseFlat') : good ? t('progressStory.change.phraseEasing') : t('progressStory.change.phraseHarder');
        const label = measureLabel(measure.key);
        const sentence = t('progressStory.change.sentence', { measure: label, phrase, period: periodWord });
        // A 1-10 measure trend (mood/stress/sleep/energy) is a number, not a
        // named thing the person said — kept out of specific-only displays.
        return [{ key: measure.key, label, direction, good, sentence, specific: false }];
      });

      // What's changing shouldn't stop at the four numeric measures — the
      // real-life things a person keeps naming (a relationship, work, a
      // specific worry) matter just as much. Track how often each one comes
      // up now vs. the period before, the same comparative logic as above,
      // just applied to what they're actually saying instead of a 1-10 scale.
      // Concerns name the actual real-life thing ("family issues", "money
      // worries") the person wrote or selected, with its own evidence quote
      // — the opposite of a generic feeling_tags word like "exhausted". Both
      // feed the same topic tally, but specificTopics remembers which labels
      // came from a concern so topicChanges below can rank them first.
      const specificTopics = new Set<string>();
      const tallyTopics = (rows: any[]) => {
        const map = new Map<string, number>();
        for (const row of rows) {
          const entries: { raw: unknown; specific: boolean }[] = [
            ...(row.feeling_tags ?? []).map((raw: unknown) => ({ raw, specific: false })),
            ...((row.additional_notes?.concerns ?? []).map((c: any) => ({ raw: c?.label, specific: true }))),
          ];
          for (const { raw, specific } of entries) {
            const value = readable(raw);
            const wordCount = value.split(/\s+/).filter(Boolean).length;
            if (!value || value.length > 50 || wordCount > 3 || value === 'evening ritual') continue;
            map.set(value, (map.get(value) ?? 0) + 1);
            if (specific) specificTopics.add(value);
          }
        }
        return map;
      };
      const topicChanges: ChangeItem[] = [];
      if (current.length >= 3 && previous.length >= 3) {
        const currentTopics = tallyTopics(current);
        const previousTopics = tallyTopics(previous);
        for (const [topic, prevCount] of previousTopics.entries()) {
          if (prevCount < 2) continue; // must have been a real theme before, not a one-off
          const curCount = currentTopics.get(topic) ?? 0;
          if (curCount === 0) {
            topicChanges.push({ key: `topic-${topic}`, label: topic, direction: 'down', good: true, sentence: t('progressStory.change.topicGone', { topic, count: prevCount }), specific: specificTopics.has(topic) });
          } else if (prevCount - curCount >= 2 && curCount / prevCount <= 0.5) {
            topicChanges.push({ key: `topic-${topic}`, label: topic, direction: 'down', good: true, sentence: t('progressStory.change.topicLess', { topic, prevCount, curCount }), specific: specificTopics.has(topic) });
          }
        }
        for (const [topic, curCount] of currentTopics.entries()) {
          const prevCount = previousTopics.get(topic) ?? 0;
          if (curCount >= 3 && curCount - prevCount >= 2) {
            topicChanges.push({ key: `topic-${topic}-up`, label: topic, direction: 'up', good: false, sentence: t('progressStory.change.topicMore', { topic, count: curCount }), specific: specificTopics.has(topic) });
          }
        }
      }
      // Cap it so the section stays scannable — a handful of the clearest
      // shifts, not every tag that moved by one mention. A real-life thing
      // the person actually named (a concern) is worth more here than a
      // generic mood word that happens to repeat often, so those sort first;
      // a stable sort keeps each group's own insertion order otherwise.
      topicChanges.sort((a, b) => {
        const aSpecific = specificTopics.has(a.label);
        const bSpecific = specificTopics.has(b.label);
        return aSpecific === bSpecific ? 0 : aSpecific ? -1 : 1;
      });
      // Real things a person named lead "What's changing"; the four generic
      // 1-10 measures follow rather than always coming first — otherwise
      // "mood is easing" crowds out "you haven't mentioned money worries as
      // much" even though the latter is the actual real-life content this
      // section exists to surface.
      const changes: ChangeItem[] = [...topicChanges.slice(0, 4), ...measureChanges];

      const counts = new Map<string, number>();
      // Positive/neutral feeling tags are reinforcement ("what's going
      // well"), not a risk signal, so they're tracked separately from the
      // "what tends to come before a harder day" patterns list. Matched on
      // the raw tag slug (locale-independent) before it's translated into
      // a label.
      const POSITIVE_TAGS = new Set(['calm', 'calm_my_body', 'calm_body', 'steady', 'neutral', 'grateful', 'hopeful', 'lighter', 'proud', 'relieved']);
      // Exact-slug matching only catches feeling_tags (a controlled
      // vocabulary). Themes/concerns/tool fields are free text or a
      // different vocabulary entirely, so they can never match a raw slug —
      // this word-level check is a second pass against the already-
      // translated label so an obviously positive theme from one of those
      // sources isn't automatically dumped into "Patterns".
      const POSITIVE_WORDS = ['calm', 'grateful', 'hopeful', 'proud', 'relieved', 'lighter', 'steadier', 'rested', 'energized', 'confident', 'accomplished', 'connected', 'better', 'improving', 'improved', 'motivated', 'encouraged', 'safe', 'supported'];
      const POSITIVE_WORD_PATTERN = new RegExp(`\\b(${POSITIVE_WORDS.join('|')})\\b`, 'i');
      const looksPositive = (value: string) => POSITIVE_WORD_PATTERN.test(value);
      const valence = new Map<string, boolean>();
      // Labels that name an actual real-life thing the person selected or
      // wrote about (a concern's own label, their own named focus area, or
      // an AI-extracted memory-fact subject from Thera chats/journaling) —
      // as opposed to a generic single-word feeling_tags/theme/dimension
      // entry. Used below to rank real content ahead of generic mood words
      // in Patterns/Going well, instead of raw mention count alone.
      const specificLabels = new Set<string>();
      // When each theme tends to show up, taken from the hour it was saved.
      const bands = new Map<string, Map<string, number>>();
      // How often each theme's own check-in was also a harder day (mood < 5)
      // or a high-stress one (stress >= 8) — the signal that turns "this
      // keeps coming up" into "this tends to come before things get harder."
      const correlation = new Map<string, { withMoodData: number; hardDay: number; highStress: number }>();
      // Entry id alongside each occurrence (when known) so "mentioned on"
      // can link straight back to the entry where it was said, not just
      // show an inert date. `note` carries the real cause/context for that
      // occurrence — a concern's own AI-extracted evidence phrase when the
      // tag came from additional_notes.concerns, otherwise a short excerpt
      // of what the person actually wrote that check-in — so expanding a
      // pattern shows what was going on, not just a bare date.
      const occurrences = new Map<string, { iso: string; entryId: string | null; note: string | null }[]>();
      // What else tends to show up on the same check-in as a given pattern —
      // another feeling tag, or the focus area it was logged under
      // (carrying_tag). A pattern labeled just "Exhausted" says nothing
      // about what's behind it; cross-referencing what else was true that
      // day (e.g. "Work" was the carrying tag on most of those entries)
      // gets closer to a real cause without needing any new data to collect.
      const coOccur = new Map<string, Map<string, number>>();
      const isValidPatternLabel = (value: string) => {
        const wordCount = value.split(/\s+/).filter(Boolean).length;
        return !!value && value.length <= 50 && wordCount <= 3 && value !== 'evening ritual';
      };
      const addCoOccurrence = (labels: string[]) => {
        const unique = [...new Set(labels)];
        for (const a of unique) {
          for (const b of unique) {
            if (a === b) continue;
            const inner = coOccur.get(a) ?? new Map<string, number>();
            inner.set(b, (inner.get(b) ?? 0) + 1);
            coOccur.set(a, inner);
          }
        }
      };
      const bandOf = (iso: unknown) => {
        const hour = typeof iso === 'string' ? new Date(iso).getHours() : NaN;
        if (Number.isNaN(hour)) return null;
        if (hour < 12) return 'mornings' as const;
        if (hour < 17) return 'afternoons' as const;
        if (hour < 22) return 'evenings' as const;
        return 'lateAtNight' as const;
      };
      // Core accumulation, shared by every signal source. `bump()` below is
      // the check-in-tag path (raw slug → readable()); bumpLabel() is also
      // called directly for sources that arrive already human-readable
      // (a focus area's translated label, an AI-extracted memory fact's
      // subject) so they don't get mangled through the feeling-tag lookup.
      const bumpLabel = (value: string, at?: unknown, mood?: number | null, stress?: number | null, entryId?: string | null, note?: string | null, weight = 1, specific = false) => {
        // A pattern tag should read like a tag, not a sentence — this is
        // what keeps an AI-extracted concern like "My relationship with my
        // girlfriend" (from additional_notes.concerns, a free-text summary,
        // not a controlled vocabulary) out of a list meant to be scannable
        // at a glance.
        if (!isValidPatternLabel(value)) return;
        counts.set(value, (counts.get(value) ?? 0) + weight);
        if (specific) specificLabels.add(value);
        if (!valence.has(value)) valence.set(value, looksPositive(value));
        const band = bandOf(at);
        if (band) {
          const inner = bands.get(value) ?? new Map<string, number>();
          inner.set(band, (inner.get(band) ?? 0) + 1);
          bands.set(value, inner);
        }
        if (typeof at === 'string') {
          const list = occurrences.get(value) ?? [];
          list.push({ iso: at, entryId: entryId ?? null, note: note?.trim() || null });
          occurrences.set(value, list);
        }
        if (typeof mood === 'number' || typeof stress === 'number') {
          const corr = correlation.get(value) ?? { withMoodData: 0, hardDay: 0, highStress: 0 };
          corr.withMoodData += 1;
          if (typeof mood === 'number' && mood < 5) corr.hardDay += 1;
          if (typeof stress === 'number' && stress >= 8) corr.highStress += 1;
          correlation.set(value, corr);
        }
      };
      const bump = (raw: unknown, at?: unknown, mood?: number | null, stress?: number | null, entryId?: string | null, note?: string | null, specific = false) => {
        const value = readable(raw);
        if (!value) return;
        // A raw feeling-tag slug carries its own fixed valence (POSITIVE_TAGS)
        // that's more reliable than word-matching the translated label —
        // only bumpLabel's generic looksPositive() applies when that's unset.
        if (!valence.has(value) && typeof raw === 'string' && POSITIVE_TAGS.has(raw.trim().toLowerCase())) {
          valence.set(value, true);
        }
        bumpLabel(value, at, mood, stress, entryId, note, 1, specific);
      };
      for (const row of current) {
        const mood = typeof row.mood_int === 'number' ? row.mood_int : null;
        const stress = typeof row.stress_int === 'number' ? row.stress_int : null;
        // The real thing the person wrote that check-in, used as a fallback
        // cause/context when a specific tag has no more precise evidence of
        // its own (see concerns below, which carry their own quote).
        const rowNote = cleanDetail(row.opening_answer || row.one_sentence || row.reflection_text) || null;
        // body_zones (e.g. "throat/chest") are physical sensations, not a
        // recurring emotional/situational theme — they don't belong next to
        // "keeps mentioning work stress" in a patterns list.
        (row.feeling_tags ?? []).forEach((item: unknown) => bump(item, row.created_at, mood, stress, row.id, rowNote));
        (row.additional_notes?.themes ?? []).forEach((item: unknown) => bump(item, row.created_at, mood, stress, row.id, rowNote));
        // additional_notes.concerns[].evidence is the AI's own "short
        // verbatim-or-close evidence phrase" for that concern (see
        // converse-checkin's prompt) — the actual cause, not just the label.
        // These are real, named things ("family issues", a specific worry),
        // not a generic feeling word, so they're marked specific.
        (row.additional_notes?.concerns ?? []).forEach((item: any) => bump(item?.label, row.created_at, mood, stress, row.id, item?.evidence || rowNote, true));
        // The focus area a check-in was logged under (picked on "What are you
        // carrying?") is itself a repeated signal worth surfacing as its own
        // pattern, not just a footnote on other patterns' co-occurrences —
        // and, like a concern, it's the person's own named real-life thing.
        const carryLabel = row.carrying_tag ? focusAreaLabel(t, row.carrying_tag) : null;
        if (carryLabel) bumpLabel(carryLabel, row.created_at, mood, stress, row.id, rowNote, 1, true);

        // Same entry's other tags + the focus area it was logged under —
        // whatever shows up alongside this pattern, not just the pattern
        // itself in isolation.
        const rowLabels: string[] = [];
        (row.feeling_tags ?? []).forEach((item: unknown) => { const v = readable(item); if (isValidPatternLabel(v)) rowLabels.push(v); });
        (row.additional_notes?.themes ?? []).forEach((item: unknown) => { const v = readable(item); if (isValidPatternLabel(v)) rowLabels.push(v); });
        (row.additional_notes?.concerns ?? []).forEach((item: any) => { const v = readable(item?.label); if (isValidPatternLabel(v)) rowLabels.push(v); });
        if (carryLabel) rowLabels.push(carryLabel);
        addCoOccurrence(rowLabels);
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

      // Memory facts' subjects are the AI's own short phrase (2-5 words per
      // its extraction prompt) rather than a tag — isValidPatternLabel's
      // 3-word cap exists to keep sentence-length concern labels out of this
      // list, which would wrongly reject a legitimate 4-5 word subject too.
      const isValidMemoryLabel = (value: string) => {
        const wordCount = value.split(/\s+/).filter(Boolean).length;
        return !!value && value.length <= 50 && wordCount <= 5;
      };
      // Patterns that only showed up via memory facts (no check-in tag ever
      // bumped them) get their own "why" copy naming where they came from,
      // since "Mentioned X times this period" would otherwise misleadingly
      // imply a check-in tag count.
      const memoryOnlyLabels = new Set<string>();
      const MEMORY_POSITIVE_KINDS = new Set(['win', 'coping']);
      const MEMORY_NEGATIVE_KINDS = new Set(['worry', 'trigger']);
      for (const fact of patternMemoryFacts) {
        const kind = String(fact.kind ?? '');
        const label = readable(fact.subject);
        if (!isValidMemoryLabel(label)) continue;
        // mention_count is a lifetime total, not scoped to this period — cap
        // its contribution so one old, heavily-mentioned fact can't dwarf
        // everything else, while still requiring the same "came up more than
        // once" floor as every other source before it counts as a pattern.
        const weight = Math.min(5, Number(fact.mention_count ?? 1));
        if (weight < 2) continue;
        let positive: boolean | null;
        if (MEMORY_POSITIVE_KINDS.has(kind)) positive = true;
        else if (MEMORY_NEGATIVE_KINDS.has(kind)) positive = false;
        else if (kind === 'person') {
          const sentiment = (fact.meta as { sentiment?: string } | null)?.sentiment;
          positive = sentiment === 'supportive' ? true : sentiment === 'tense' ? false : null;
          if (positive === null) continue; // too ambiguous to place either way
        } else {
          positive = looksPositive(`${fact.subject ?? ''} ${fact.detail ?? ''}`);
        }
        if (!counts.has(label)) memoryOnlyLabels.add(label);
        if (!valence.has(label)) valence.set(label, positive);
        // An AI-extracted memory fact (from Thera chats, journaling or
        // reflections) names a specific real-life subject, not a generic
        // mood word, so it's marked specific like concerns/carrying_tag.
        bumpLabel(label, fact.last_seen_at, null, null, null, fact.detail ?? null, weight, true);
      }

      // Patterns/Going well should lead with the real-life things a person
      // actually named (a concern, their own focus area, a recurring memory
      // fact) rather than whichever generic feeling_tags word happens to
      // repeat most — those still count, but only fill in once the specific
      // ones are shown. A stable sort keeps each tier's own count ordering.
      const allPatternEntries = [...counts.entries()]
        .filter(([, count]) => count >= 2)
        .sort((a, b) => {
          const aSpecific = specificLabels.has(a[0]);
          const bSpecific = specificLabels.has(b[0]);
          if (aSpecific !== bSpecific) return aSpecific ? -1 : 1;
          return b[1] - a[1];
        });
      const buildPatternItem = ([label, count]: [string, number], isPositive: boolean): PatternItem => {
        const inner = [...(bands.get(label)?.entries() ?? [])].sort((a, b) => b[1] - a[1]);
        const top = inner[0];
        // Only claim a time of day when most of the mentions actually cluster there.
        const bandKey = top && top[1] >= 2 && top[1] / count >= 0.6 ? top[0] : null;
        const when = bandKey ? t(`progressStory.pattern.band.${bandKey}`) : null;
        const confidence = count >= 3 ? 'pattern' as const : 'early observation' as const;

        // Positive/neutral tags are reinforcement, not a risk signal — they
        // never get the "comes before a harder day" framing, regardless of
        // how they happen to correlate with mood/stress.
        const corr = correlation.get(label);
        const hardRatio = !isPositive && corr && corr.withMoodData >= 2 ? corr.hardDay / corr.withMoodData : 0;
        const stressRatio = !isPositive && corr && corr.withMoodData >= 2 ? corr.highStress / corr.withMoodData : 0;
        const notices = !isPositive && confidence === 'pattern' && (hardRatio >= 0.6 || stressRatio >= 0.6);
        const signal: PatternItem['signal'] = confidence === 'early observation' ? 'early' : notices ? 'notice' : 'steady';

        const plural = count !== 1;
        // A pattern that only ever came up via memory facts (Thera chats,
        // journaling, reflections — no check-in tag) says so, rather than
        // claiming a "this period" check-in count it doesn't actually have.
        const why = memoryOnlyLabels.has(label)
          ? t('progressStory.pattern.whyMemory', { count })
          : signal === 'early'
          ? t(when ? (plural ? 'progressStory.pattern.whyEarlyWhenPlural' : 'progressStory.pattern.whyEarlyWhen') : (plural ? 'progressStory.pattern.whyEarlyPlural' : 'progressStory.pattern.whyEarly'), { count, when })
          : signal === 'notice' && hardRatio >= 0.6
          ? t('progressStory.pattern.whyNoticeHardDay', { count, total: current.length, hardDay: corr!.hardDay })
          : signal === 'notice'
          ? t(plural ? 'progressStory.pattern.whyNoticeStressPlural' : 'progressStory.pattern.whyNoticeStress', { count })
          : t(when ? (plural ? 'progressStory.pattern.whySteadyWhenPlural' : 'progressStory.pattern.whySteadyWhen') : (plural ? 'progressStory.pattern.whySteadyPlural' : 'progressStory.pattern.whySteady'), { count, when });

        // Dedupe by calendar day, not exact timestamp — the display only
        // shows day granularity, so two different-time mentions on the same
        // day previously rendered as the same date listed twice. Sorting
        // first means the day's most recent mention (with its own
        // note/link) is the one kept. date is kept as a real ISO string
        // (not pre-formatted) so a shared timeline component can format it
        // once at render time, consistently with AI-sourced occurrences.
        const seenDay = new Set<string>();
        const occurredOn: PatternOccurrence[] = (occurrences.get(label) ?? [])
          .sort((a, b) => b.iso.localeCompare(a.iso))
          .filter((o) => (seenDay.has(dayKey(new Date(o.iso))) ? false : (seenDay.add(dayKey(new Date(o.iso))), true)))
          .slice(0, 10)
          .map((o) => ({ date: o.iso.slice(0, 10), href: o.entryId ? `/journal/entry/${o.entryId}` : null, note: o.note ?? undefined }));

        // Top 1-2 other things that show up alongside this one on the same
        // check-ins, strong enough to not just be one coincidental overlap.
        const relatedTo = [...(coOccur.get(label)?.entries() ?? [])]
          .filter(([, n]) => n >= 2)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .map(([other]) => other);

        // Give the person something concrete about each one — their own words
        // from the latest mention, and what tends to come up alongside it.
        const latestNote = occurredOn.find((o) => o.note && o.note.trim())?.note?.trim();
        const contextBits: string[] = [];
        if (latestNote) {
          const short = latestNote.length > 120 ? `${latestNote.slice(0, 117).trimEnd()}…` : latestNote;
          contextBits.push(t('progressStory.pattern.contextNote', { note: short, defaultValue: 'Last time you said: “{{note}}”.' }));
        }
        if (relatedTo.length > 0) {
          contextBits.push(t('progressStory.pattern.contextRelated', { related: relatedTo.join(' and '), defaultValue: 'Often comes up alongside {{related}}.' }));
        }
        const whyWithContext = contextBits.length ? `${why} ${contextBits.join(' ')}` : why;

        return { label, count, confidence, when, signal, why: whyWithContext, occurredOn, relatedTo, specific: specificLabels.has(label) };
      };
      const patterns: PatternItem[] = allPatternEntries.filter(([label]) => !valence.get(label)).slice(0, 8).map((entry) => buildPatternItem(entry, false));
      const goingWell: PatternItem[] = allPatternEntries.filter(([label]) => valence.get(label)).slice(0, 8).map((entry) => buildPatternItem(entry, true));

      const actionGroups = new Map<string, { total: number; helpful: number; route: string | null }>();
      for (const action of actions) {
        const label = String(action.action_title || t('progressStory.help.defaultActionLabel'));
        const item = actionGroups.get(label) ?? { total: 0, helpful: 0, route: null };
        item.total += 1;
        if (action.found_helpful === true) item.helpful += 1;
        // Most recent completion's route wins — actions are iterated newest-first.
        if (!item.route && action.route) item.route = normalizeActionRoute(action.route);
        actionGroups.set(label, item);
      }
      const helps = [...actionGroups.entries()].sort((a, b) => b[1].helpful - a[1].helpful || b[1].total - a[1].total).slice(0, 6).map(([label, value]) => {
        const ratio = value.helpful / value.total;
        const status: HelpItem['status'] = value.total >= 3 && ratio >= .6 ? 'helped before' : value.helpful > 0 ? 'worth trying again' : 'not enough evidence yet';
        // HelpRow already shows `label` as the card's own heading right above
        // this sentence, so the sentence itself never repeats it — it just
        // says what actually happened, by the numbers, which also means one
        // phrasing works whether the thing tried was a technique or a Moment.
        const sentence = status === 'helped before'
          ? t('progressStory.help.helpedBefore', { helpful: value.helpful, total: value.total })
          : status === 'worth trying again'
            ? (value.total <= 1
                ? t('progressStory.help.triedOnceHelped')
                : t('progressStory.help.triedMultipleHelped', { helpful: value.helpful, total: value.total }))
            : (value.total <= 1
                ? t('progressStory.help.triedOnceNotEnough')
                : t('progressStory.help.triedMultipleNotEnough', { total: value.total }));
        return { label, occurrences: value.total, status, sentence, href: value.route };
      });

      const profile = profileRes.data as any;
      const focusAreas = [...flattenItemIds(profile?.life_experiences), ...((profile?.custom_focus_areas as string[] | null) ?? [])].map(readable).filter(Boolean);

      // What's changed for the specific things the person said they're
      // carrying — check_ins.carrying_tag links each entry back to one of
      // their own Focus Areas/custom tags, but nothing read it until now.
      const carryingIds = [...new Set([...flattenItemIds(profile?.life_experiences), ...((profile?.custom_focus_areas as string[] | null) ?? [])])];
      const MIN_TAGGED_FOR_TREND = 3;
      const carryingTrends: CarryingTrendItem[] = carryingIds.flatMap((id) => {
        const currentRows = current.filter((row) => row.carrying_tag === id);
        if (currentRows.length < MIN_TAGGED_FOR_TREND) return [];
        const previousRows = previous.filter((row) => row.carrying_tag === id);
        const avgMood = mean(currentRows.map((row) => row.mood_int).filter((value: unknown): value is number => typeof value === 'number'));
        const previousAvgMood = previousRows.length >= MIN_TAGGED_FOR_TREND
          ? mean(previousRows.map((row) => row.mood_int).filter((value: unknown): value is number => typeof value === 'number'))
          : null;
        const label = focusAreaLabel(t, id);
        let trend: CarryingTrendItem['trend'] = null;
        let sentence: string;
        if (previousAvgMood == null || avgMood == null) {
          trend = 'new';
          sentence = t('progressStory.carrying.sentenceCount', { label, count: currentRows.length });
        } else {
          const difference = avgMood - previousAvgMood;
          trend = Math.abs(difference) < .4 ? 'flat' : difference > 0 ? 'easing' : 'harder';
          sentence = t(
            trend === 'flat' ? 'progressStory.carrying.sentenceFlat'
              : trend === 'easing' ? 'progressStory.carrying.sentenceEasing'
              : 'progressStory.carrying.sentenceHarder',
            { label, count: currentRows.length },
          );
        }
        return [{ id, label, count: currentRows.length, previousCount: previousRows.length, avgMood, previousAvgMood, trend, sentence }];
      });

      // Parts of the person's own usual day ("Your usual day" on Focus Areas):
      // only reported when at least 3 check-ins this period actually mention
      // that part of their day, compared against their other check-ins.
      const myDay = typeof profile?.focus_area_context?.__my_day === 'string' ? profile.focus_area_context.__my_day.toLowerCase() : '';
      const DAY_PARTS: Record<string, string[]> = {
        work: ['work', 'job', 'shift', 'office', 'boss'], study: ['school', 'uni', 'class', 'study', 'exam', 'college'],
        commute: ['commute', 'train', 'bus', 'drive', 'traffic'], kids: ['kids', 'children', 'son', 'daughter', 'school run'],
        gym: ['gym', 'run', 'walk', 'exercise', 'workout'], sleep: ['sleep', 'bed', 'night'], partner: ['partner', 'husband', 'wife', 'boyfriend', 'girlfriend'],
      };
      const textOf = (row: any) => [row.opening_answer, row.one_sentence, row.reflection_text, row.reflection, row.title].filter((v) => typeof v === 'string').join(' ').toLowerCase();
      const avgMoodAll = mean(current.map((row) => row.mood_int).filter((v: unknown): v is number => typeof v === 'number'));
      for (const [part, words] of Object.entries(DAY_PARTS)) {
        if (!myDay || !words.some((w) => myDay.includes(w))) continue;
        const rows = current.filter((row) => words.some((w) => textOf(row).includes(w)));
        if (rows.length < MIN_TAGGED_FOR_TREND) continue;
        const avgMood = mean(rows.map((row) => row.mood_int).filter((v: unknown): v is number => typeof v === 'number'));
        const label = t(`progressStory.dayPart.${part}`, part);
        let trend: CarryingTrendItem['trend'] = 'new';
        let sentence = t('progressStory.dayPart.mentioned', { label, count: rows.length, defaultValue: '{{label}} came up in {{count}} check-ins.' });
        if (avgMood != null && avgMoodAll != null) {
          const diff = avgMood - avgMoodAll;
          trend = Math.abs(diff) < .4 ? 'flat' : diff > 0 ? 'easing' : 'harder';
          if (trend === 'easing') sentence = t('progressStory.dayPart.better', { label, count: rows.length, defaultValue: 'On the {{count}} check-ins that mentioned {{label}}, your mood was higher than your usual.' });
          if (trend === 'harder') sentence = t('progressStory.dayPart.harder', { label, count: rows.length, defaultValue: 'On the {{count}} check-ins that mentioned {{label}}, your mood was lower than your usual.' });
        }
        carryingTrends.push({ id: `day-${part}`, label, count: rows.length, previousCount: 0, avgMood, previousAvgMood: avgMoodAll, trend, sentence });

        // Same evidence, surfaced where it belongs: harder parts of the day
        // become a Pattern, steadier ones become Going well. Linked back to
        // the real check-ins that mentioned them.
        if (trend === 'harder' || trend === 'easing') {
          const item: PatternItem = {
            label, count: rows.length, confidence: 'pattern', when: null,
            signal: trend === 'harder' ? 'notice' : 'steady',
            why: t(trend === 'harder' ? 'progressStory.dayPart.patternWhy' : 'progressStory.dayPart.goingWellWhy', { label, count: rows.length, defaultValue: trend === 'harder' ? 'Part of your usual day. Check-ins that mention it tend to be heavier.' : 'Part of your usual day. Check-ins that mention it tend to be steadier.' }),
            occurredOn: rows.slice(-5).reverse().map((row) => ({ date: String(row.created_at).slice(0, 10), href: `/journal/entry/${row.id}`, note: cleanDetail(row.opening_answer || row.one_sentence || row.reflection_text) || undefined })),
            relatedTo: [],
            specific: true,
          };
          const target = trend === 'harder' ? patterns : goingWell;
          if (!target.some((p) => p.label.toLowerCase() === label.toLowerCase())) target.unshift(item);
        }

        // What helps: things done on days this part of life came up.
        const days = new Set(rows.map((row) => dayKey(new Date(row.created_at))));
        for (const help of helps) {
          const matched = actions.filter((a) => String(a.action_title) === help.label && a.found_helpful === true && days.has(dayKey(new Date(a.completed_at))));
          if (matched.length >= 2 && !help.sentence.includes(label)) {
            help.sentence = `${help.sentence} ${t('progressStory.dayPart.helpsOn', { label, count: matched.length, defaultValue: 'Helped {{count}} times on days you mentioned {{label}}.' })}`;
          }
        }
      }

      // "You've had better mornings since you started walking" — the
      // reciprocal half of checking in: not just tracking a habit for its
      // own sake, but showing that it actually went somewhere. A habit only
      // qualifies once it has real before-and-after check-in data on both
      // sides, and only while it's still being tracked (removed habits
      // don't get credited). The banded (time-of-day) comparison is tried
      // first since it's the more specific, more useful claim; the
      // unbanded one is a fallback so a real improvement isn't lost just
      // because it doesn't cluster in one part of the day.
      const latestHabitRow = habitRows[habitRows.length - 1];
      const currentHabitNames = new Set<string>(
        ((latestHabitRow?.entry_data?.habits ?? []) as any[])
          .map((h: any) => (typeof h?.name === 'string' ? h.name.trim() : ''))
          .filter(Boolean),
      );
      const habitFirstSeen = new Map<string, { label: string; startedAt: string }>();
      for (const row of habitRows) {
        for (const h of (row.entry_data?.habits ?? []) as any[]) {
          const name = typeof h?.name === 'string' ? h.name.trim() : '';
          if (!name) continue;
          const key = name.toLowerCase();
          if (!habitFirstSeen.has(key)) habitFirstSeen.set(key, { label: name, startedAt: row.created_at });
        }
      }
      const MIN_HABIT_AGE_DAYS = 10;
      const MIN_SIDE_COUNT = 3;
      const BANDED_THRESHOLD = 0.6;
      const OVERALL_THRESHOLD = 0.8;
      const TIME_BANDS: TimeBand[] = ['mornings', 'afternoons', 'evenings', 'lateAtNight'];
      const habitImpacts: HabitImpactItem[] = [];
      for (const [key, { label, startedAt }] of habitFirstSeen.entries()) {
        if (!currentHabitNames.has(label)) continue;
        const ageDays = (now.getTime() - new Date(startedAt).getTime()) / 86_400_000;
        if (ageDays < MIN_HABIT_AGE_DAYS) continue;

        const before = habitMoodRows.filter((row) => typeof row.mood_int === 'number' && row.created_at < startedAt);
        const after = habitMoodRows.filter((row) => typeof row.mood_int === 'number' && row.created_at >= startedAt);
        if (before.length < MIN_SIDE_COUNT || after.length < MIN_SIDE_COUNT) continue;

        let best: { band: TimeBand; diff: number; beforeAvg: number; afterAvg: number; beforeCount: number; afterCount: number } | null = null;
        for (const band of TIME_BANDS) {
          const b = before.filter((row) => bandOf(row.created_at) === band);
          const a = after.filter((row) => bandOf(row.created_at) === band);
          if (b.length < MIN_SIDE_COUNT || a.length < MIN_SIDE_COUNT) continue;
          const beforeAvg = mean(b.map((row) => row.mood_int)) as number;
          const afterAvg = mean(a.map((row) => row.mood_int)) as number;
          const diff = afterAvg - beforeAvg;
          if (diff >= BANDED_THRESHOLD && (!best || diff > best.diff)) {
            best = { band, diff, beforeAvg, afterAvg, beforeCount: b.length, afterCount: a.length };
          }
        }

        if (best) {
          habitImpacts.push({
            id: key, label, startedAt, band: best.band,
            beforeAvg: best.beforeAvg, afterAvg: best.afterAvg, beforeCount: best.beforeCount, afterCount: best.afterCount,
            sentence: t('progressStory.habit.sentenceBanded', { when: t(`progressStory.pattern.band.${best.band}`), habit: label }),
          });
          continue;
        }

        const beforeAvg = mean(before.map((row) => row.mood_int)) as number;
        const afterAvg = mean(after.map((row) => row.mood_int)) as number;
        if (afterAvg - beforeAvg >= OVERALL_THRESHOLD) {
          habitImpacts.push({
            id: key, label, startedAt, band: null,
            beforeAvg, afterAvg, beforeCount: before.length, afterCount: after.length,
            sentence: t('progressStory.habit.sentenceOverall', { habit: label }),
          });
        }
      }
      habitImpacts.sort((a, b) => (b.afterAvg - b.beforeAvg) - (a.afterAvg - a.beforeAvg));

      const entryJourney: JourneyItem[] =current.slice().reverse().slice(0, 24).map((row) => { const kind = historyEntryKind(row); return { id: row.id, date: row.created_at, kind, label: row.title || historyKindLabel(t, kind), detail: cleanDetail(row.opening_answer || row.reflection_text || row.reflection || row.one_sentence), href: `/journal/entry/${row.id}` }; });
      const actionJourney: JourneyItem[] = actions.slice(0, 12).map((row) => ({ id: `action-${row.id}`, date: row.completed_at, kind: 'action', label: row.action_title, detail: row.found_helpful === true ? t('progressStory.action.markedHelpful') : row.found_helpful === false ? t('progressStory.action.notDifferent') : t('progressStory.action.completed'), href: null }));
      const journey = [...entryJourney, ...actionJourney].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);

      const previousActions = (previousActionsRes.data?? []) as unknown as { found_helpful: boolean | null }[];
      const previousMemoryFacts = (previousMemoryFactsRes.data?? []) as unknown as { kind: string }[];
      const wellbeingScore = applyActivityAndContentSignal(wellbeingScoreFor(current), {
        foundHelpful: actions.map((a) => a.found_helpful ?? null),
        memoryFactKinds: memoryFacts.map((f) => String(f.kind ?? '')),
      });
      const previousWellbeingScore = applyActivityAndContentSignal(wellbeingScoreFor(previous), {
        foundHelpful: previousActions.map((a) => a.found_helpful ?? null),
        memoryFactKinds: previousMemoryFacts.map((f) => String(f.kind ?? '')),
      });

      return { hasAnyCheckIn: all.length > 0, checkInCount: current.length, previousCheckInCount: previous.length, summary, daily, changes, patterns, goingWell, helps, focusAreas, journey, carryingTrends, habitImpacts: habitImpacts.slice(0, 2), wellbeingScore, previousWellbeingScore, sessionDates };
    },
  });
}

function cleanDetail(value: unknown) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, 110) : '';
}

export const STREAK_MILESTONES = [7, 14, 30, 60, 100, 180, 365];

export interface CheckInStreak { current: number; longest: number; nextMilestone: number | null }

/**
 * A live "how consistently am I showing up" signal, independent of the
 * range selector above — unlike MonthInReview's bestStreak (last calendar
 * month only), this is the run ending today/yesterday, the number that
 * actually answers "am I still on a streak right now."
 */
export function useCheckInStreak() {
  const { user } = useAuth();
  return useQuery<CheckInStreak>({
    queryKey: ['checkin-streak', user?.id],
    enabled: !!user?.id,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('check_ins')
        .select('created_at')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(400);
      if (error) throw error;
      const days = new Set((data ?? []).map((row) => dayKey(new Date(row.created_at))));

      // `current` shares Dashboard's streak-shield logic (one missed day
      // forgiven every 14 days) so the live streak number agrees across
      // screens — previously this used a plain consecutive-day count with
      // no grace, while Dashboard's did, so the same user could see two
      // different streaks depending which page they looked at.
      const current = calculateStreakWithShield(data ?? []).streak;

      let longest = 0; let run = 0; let prevTime: number | null = null;
      [...days].sort().forEach((key) => {
        const time = new Date(`${key}T00:00:00Z`).getTime();
        run = prevTime !== null && time - prevTime === 86400000 ? run + 1 : 1;
        prevTime = time;
        longest = Math.max(longest, run);
      });

      const nextMilestone = STREAK_MILESTONES.find((value) => value > current) ?? null;
      return { current, longest: Math.max(longest, current), nextMilestone };
    },
  });
}