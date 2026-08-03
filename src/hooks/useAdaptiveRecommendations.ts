import { useMemo } from 'react';
import { useUserIntelligence } from '@/hooks/useUserIntelligence';

export interface AdaptiveRecommendation {
  id: string;
  name: string;
  reason: string;
  explanation: string;
  route: string;
  score: number;
}

export interface TrackItem {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
}

export interface ToolItem {
  id: string;
  name: string;
  type: string;
  tags?: string[];
}

const KEYWORD_TO_ROUTE: Record<string, string> = {
  anxiety: '/emergency-calm?start=grounding',
  worry: '/emergency-calm?start=breathing',
  stress: '/emergency-calm?start=breathing',
  burnout: '/emergency-calm?start=breathing',
  overwhelm: '/emergency-calm?start=grounding',
  overthinking: '/therapeutic-tools',
  rumination: '/therapeutic-tools',
  sleep: '/ritual/evening',
  insomnia: '/ritual/evening',
  loneliness: '/journal',
  mood: '/journal',
  depression: '/journal',
  trauma: '/emergency-calm?start=grounding',
  grounding: '/emergency-calm?start=grounding',
  confidence: '/therapeutic-tools',
  relationship: '/journal',
  grief: '/journal',
};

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

function trackRoute(track: TrackItem): string {
  const hay = `${track.name} ${track.description ?? ''} ${(track.tags ?? []).join(' ')}`.toLowerCase();
  for (const [keyword, route] of Object.entries(KEYWORD_TO_ROUTE)) {
    if (hay.includes(keyword)) return route;
  }
  return '/tracks';
}

function toolRoute(tool: ToolItem): string {
  const hay = `${tool.name} ${tool.type}`.toLowerCase();
  for (const [keyword, route] of Object.entries(KEYWORD_TO_ROUTE)) {
    if (hay.includes(keyword)) return route;
  }
  return '/therapeutic-tools';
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
      route: trackRoute(track),
      score: scoreTrack(track, tags, focusAreas, moodTrend, stressTrend, sleepTrend, completedTrackIds, toolHistory),
    }));

    const toolRecs = tools.map((tool) => ({
      id: tool.id,
      name: tool.name,
      reason: reasonFromScore(tool, tags, focusAreas, moodTrend, stressTrend, sleepTrend),
      explanation: `A quick tool that fits your current state.`,
      route: toolRoute(tool),
      score: scoreTool(tool, tags, focusAreas, moodTrend, stressTrend, sleepTrend, toolHistory),
    }));

    return [...trackRecs, ...toolRecs]
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .filter((r) => r.score > -2);
  }, [intelligence, tracks, tools, completedTrackIds, toolHistory, limit]);

  return { recommendations, loading: loading || !intelligence };
}
