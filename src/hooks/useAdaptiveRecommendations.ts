import { useMemo } from 'react';
import { useUserIntelligence } from '@/hooks/useUserIntelligence';
import { resolveSuggestionRoute } from '@/lib/appRoutes';

export interface AdaptiveRecommendation {
  id: string;
  name: string;
  reason: string;
  explanation: string;
  /** In-app destination. Empty when this is an off-app action. */
  route: string;
  /** True when nothing in the app fits and we suggest a real-world action. */
  offApp?: boolean;
  /** The real-world instruction shown when offApp is true. */
  action?: string;
  score: number;
}

export interface TrackItem {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  /** Explicit destination. Takes priority over keyword matching. */
  route?: string;
}

export interface ToolItem {
  id: string;
  name: string;
  type: string;
  tags?: string[];
  /** Explicit destination. Takes priority over keyword matching. */
  route?: string;
}

const KEYWORD_TO_ROUTE: Record<string, string> = {
  panic: '/moments/spiralling',
  spiral: '/moments/spiralling',
  anxiety: '/moments/ground',
  anxious: '/moments/ground',
  grounding: '/moments/ground',
  worry: '/tools?tool=worry-tree',
  overthinking: '/tools?tool=rumination-timer',
  rumination: '/tools?tool=rumination-timer',
  stress: '/emergency-calm?start=breathing',
  overwhelm: '/moments/overwhelmed',
  burnout: '/tools?tool=burnout-check',
  'burnt out': '/tools?tool=burnout-check',
  energy: '/tools?tool=energy-audit',
  boundaries: '/tools?tool=boundary-builder',
  boundary: '/tools?tool=boundary-builder',
  sleep: '/ritual/evening',
  insomnia: '/ritual/evening',
  evening: '/ritual/evening',
  loneliness: '/journal',
  lonely: '/journal',
  mood: '/check-in',
  depression: '/journal',
  low: '/journal',
  trauma: '/moments/ground',
  safe: '/tools?tool=safe-place',
  confidence: '/tools?tool=social-confidence',
  social: '/tools?tool=social-confidence',
  relationship: '/tools?tool=communication-templates',
  parenting: '/journal',
  grief: '/moments/grief',
  decision: '/tools?tool=change-readiness',
  urge: '/tools?tool=urge-surfing',
  habit: '/tools?tool=habit-tracker',
  goal: '/tools?tool=micro-goals',
  focus: '/tools?tool=focus-block',
  thought: '/tools?tool=thought-challenge',
  reflection: '/journal',
  journal: '/journal',
  progress: '/growth',
  talk: '/support-chat',
  thera: '/support-chat',
};

/**
 * Real-world actions used when nothing in the app genuinely matches, so a
 * recommendation never becomes a dead link into a generic list.
 */
const OFF_APP_ACTIONS: Array<{ test: RegExp; action: string }> = [
  { test: /(burnout|burnt out|exhaust|tired|drained)/, action: 'Take a 15 minute break away from screens before your next task.' },
  { test: /(sleep|insomnia|night)/, action: 'Put your phone in another room an hour before bed tonight.' },
  { test: /(lonely|loneliness|isolat)/, action: 'Send one short message to someone you have not spoken to this week.' },
  { test: /(anger|frustrat|irritab)/, action: 'Step outside and walk for five minutes before responding to what annoyed you.' },
  { test: /(parent|family|child)/, action: 'Give one uninterrupted ten minute stretch of attention today, phone away.' },
  { test: /(work|deadline|admin)/, action: 'Pick the three things that actually matter today and let the rest wait.' },
  { test: /(body|pain|movement)/, action: 'Stretch or walk for five minutes to let your body reset.' },
];

function offAppActionFor(hay: string): string {
  for (const { test, action } of OFF_APP_ACTIONS) {
    if (test.test(hay)) return action;
  }
  return 'Step outside for five minutes without your phone and notice what you see.';
}


function normalizeTags(items: Array<{ tag: string; count: number }> | undefined): string[] {
  if (!items) return [];
  return items.map((t) => t.tag.toLowerCase());
}

function focusAreaTags(lifeExperiences: string[] | undefined, customFocus: string[] | undefined): string[] {
  const out: string[] = [];
  for (const id of lifeExperiences ?? []) out.push(id.replace(/_/g, ' ').toLowerCase());
  for (const c of customFocus ?? []) out.push(c.toLowerCase());
  return out;
}

function scoreTrack(
  track: TrackItem,
  tags: string[],
  focusAreas: string[],
  moodTrend: string | null,
  stressTrend: string | null,
  sleepTrend: string | null,
  completedTrackIds: string[],
  toolHistory: string[],
): number {
  let score = 0;
  const hay = `${track.name} ${track.description ?? ''} ${(track.tags ?? []).join(' ')}`.toLowerCase();

  // Match to dominant tags / focus areas
  for (const tag of tags) {
    if (hay.includes(tag)) score += 4;
  }
  for (const area of focusAreas) {
    if (hay.includes(area)) score += 5;
  }

  // Match to current trend direction
  if (stressTrend === 'declining' && /(stress|burnout|overwhelm)/.test(hay)) score += 3;
  if (moodTrend === 'declining' && /(mood|depression|low)/.test(hay)) score += 3;
  if (sleepTrend === 'declining' && /(sleep|insomnia|rest)/.test(hay)) score += 3;
  if (moodTrend === 'improving' && /(confidence|strength|gratitude)/.test(hay)) score += 2;

  // Down-rank completed and already started-but-not-finished
  if (completedTrackIds.includes(track.id)) score -= 8;

  // Down-rank if user has many tools but this type isn't in history (suggest variety only gently)
  if (toolHistory.length > 0 && !toolHistory.some((t) => hay.includes(t))) score -= 1;

  return score;
}

function scoreTool(
  tool: ToolItem,
  tags: string[],
  focusAreas: string[],
  moodTrend: string | null,
  stressTrend: string | null,
  sleepTrend: string | null,
  toolHistory: string[],
): number {
  let score = 0;
  const hay = `${tool.name} ${tool.type} ${(tool.tags ?? []).join(' ')}`.toLowerCase();

  for (const tag of tags) if (hay.includes(tag)) score += 4;
  for (const area of focusAreas) if (hay.includes(area)) score += 5;

  if (stressTrend === 'declining' && /(breathing|ground|calm)/.test(hay)) score += 3;
  if (moodTrend === 'declining' && /(journal|reflect|gratitude)/.test(hay)) score += 3;
  if (sleepTrend === 'declining' && /(ritual|sleep|wind)/.test(hay)) score += 3;

  // Don't repeat the most recently used tool type too heavily
  const recentTool = toolHistory[0];
  if (recentTool && tool.type === recentTool) score -= 3;

  return score;
}

type Destination = { route: string; offApp?: boolean; action?: string };

function keywordRoute(hay: string): string | null {
  for (const [keyword, route] of Object.entries(KEYWORD_TO_ROUTE)) {
    if (hay.includes(keyword)) return route;
  }
  return null;
}

function trackDestination(track: TrackItem): Destination {
  const explicit = resolveSuggestionRoute(track.route);
  if (explicit) return { route: explicit };
  const hay = `${track.name} ${track.description ?? ''} ${(track.tags ?? []).join(' ')}`.toLowerCase();
  // A track opens inside the tracks page with the track pre-selected.
  if (track.id) return { route: `/tracks?trackId=${encodeURIComponent(track.id)}` };
  const kw = resolveSuggestionRoute(keywordRoute(hay));
  if (kw) return { route: kw };
  return { route: '', offApp: true, action: offAppActionFor(hay) };
}

function toolDestination(tool: ToolItem, resolvedRoute?: string): Destination {
  const explicit = resolveSuggestionRoute(tool.route);
  if (explicit) return { route: explicit };
  const resolved = resolveSuggestionRoute(resolvedRoute);
  if (resolved && resolved !== '/tools') {
    return { route: resolved };
  }
  const hay = `${tool.name} ${tool.type} ${(tool.tags ?? []).join(' ')}`.toLowerCase();
  const kw = resolveSuggestionRoute(keywordRoute(hay));
  if (kw) return { route: kw };
  return { route: '', offApp: true, action: offAppActionFor(hay) };
}


function reasonFromScore(
  item: { name: string; type?: string },
  tags: string[],
  focusAreas: string[],
  moodTrend: string | null,
  stressTrend: string | null,
  sleepTrend: string | null,
): string {
  const hay = item.name.toLowerCase();
  const matchedTag = tags.find((t) => hay.includes(t));
  const matchedFocus = focusAreas.find((a) => hay.includes(a));

  if (matchedFocus) return `Because you said ${matchedFocus} is on your mind`;
  if (matchedTag) return `Because ${matchedTag} has been coming up for you`;
  if (stressTrend === 'declining') return 'Because stress has been rising lately';
  if (sleepTrend === 'declining') return 'Because sleep has been uneven lately';
  if (moodTrend === 'declining') return 'Because your mood has been dipping';
  return 'A gentle next step for today';
}

interface UseAdaptiveRecommendationsOptions {
  tracks?: TrackItem[];
  tools?: ToolItem[];
  completedTrackIds?: string[];
  toolHistory?: string[];
  limit?: number;
}

export function useAdaptiveRecommendations(options: UseAdaptiveRecommendationsOptions = {}) {
  const { data: intelligence, loading } = useUserIntelligence();
  const { tracks = [], tools = [], completedTrackIds = [], toolHistory = [], limit = 6 } = options;

  const recommendations = useMemo<AdaptiveRecommendation[]>(() => {
    if (!intelligence) return [];
    if (tracks.length === 0 && tools.length === 0) return [];

    const tags = normalizeTags(intelligence.dominant_tags_30d);
    const focusAreas = focusAreaTags(intelligence.carrying_snapshot, intelligence.custom_focus_snapshot);
    const moodTrend = intelligence.mood_trend_14d;
    const stressTrend = intelligence.stress_trend_14d;
    const sleepTrend = intelligence.sleep_trend_14d;

    const trackRecs = tracks.map((track) => ({
      id: track.id,
      name: track.name,
      reason: reasonFromScore(track, tags, focusAreas, moodTrend, stressTrend, sleepTrend),
      explanation: `This matches what Theralink sees in your recent patterns: ${tags.slice(0, 3).join(', ') || 'early days yet'}.`,
      ...trackDestination(track),
      score: scoreTrack(track, tags, focusAreas, moodTrend, stressTrend, sleepTrend, completedTrackIds, toolHistory),
    }));

    const toolRecs = tools.map((tool) => ({
      id: tool.id,
      name: tool.name,
      reason: reasonFromScore(tool, tags, focusAreas, moodTrend, stressTrend, sleepTrend),
      explanation: `A quick tool that fits your current state.`,
      ...toolDestination(tool),
      score: scoreTool(tool, tags, focusAreas, moodTrend, stressTrend, sleepTrend, toolHistory),
    }));


    // Guided tracks are useful but they should never dominate the card, and
    // the same four items shouldn't greet the user every single day.
    const dayIndex = Math.floor(Date.now() / 86400000);
    const prepared = [...trackRecs, ...toolRecs]
      .filter((r) => r.score > 0)
      .filter((r) => r.offApp || !!resolveSuggestionRoute(r.route))
      .map((r) => ({ ...r, route: r.offApp ? '' : (resolveSuggestionRoute(r.route) as string) }))
      .sort((a, b) => b.score - a.score);

    const trackPool = prepared.filter((r) => tracks.some((t) => t.id === r.id));
    const otherPool = prepared.filter((r) => !tracks.some((t) => t.id === r.id));

    // Rotate within the pool of good matches so today's set differs from
    // yesterday's without ever surfacing something irrelevant.
    const rotate = <T,>(list: T[]) => {
      if (list.length <= 1) return list;
      const offset = dayIndex % list.length;
      return [...list.slice(offset), ...list.slice(0, offset)];
    };

    const strong = otherPool.slice(0, Math.max(2, Math.ceil(limit / 2)));
    const rest = rotate(otherPool.slice(strong.length));
    const nonTrack = [...strong, ...rest];

    const out = [...nonTrack.slice(0, Math.max(0, limit - 1))];
    if (trackPool.length) out.push(trackPool[dayIndex % trackPool.length]);
    if (out.length < limit) {
      for (const item of nonTrack.slice(Math.max(0, limit - 1))) {
        if (out.length >= limit) break;
        out.push(item);
      }
    }

    return out.slice(0, limit);
  }, [intelligence, tracks, tools, completedTrackIds, toolHistory, limit]);


  return { recommendations, loading: loading || !intelligence };
}
