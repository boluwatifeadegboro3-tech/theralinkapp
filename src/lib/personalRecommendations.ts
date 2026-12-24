import { inEnglish, type Say } from '@/i18n/plain';
import { getRecommendedActions } from '@/lib/momentRecommendations';
import { dateLanguage } from '@/lib/dateFormat';

export function personalizationAllowed(preferences: { ai_features_enabled?: boolean | null; ai_personalization_enabled?: boolean | null } | null): boolean {
  return preferences?.ai_features_enabled !== false && preferences?.ai_personalization_enabled !== false;
}

export interface RecommendationAction {
  action_title: string | null;
  route: string | null;
  found_helpful: boolean | null;
  completed_at: string;
}

export interface RecommendationCheckIn {
  created_at: string;
  sleep_quality_int: number | null;
  reflection_text: string | null;
  opening_answer: string | null;
  one_sentence: string | null;
}

export interface RecommendationTrack {
  id: string;
  name: string;
}

export interface PersonalRecommendation {
  id: string;
  title: string;
  reason: string;
  to: string;
  kind: 'again' | 'read' | 'programme' | 'sleep';
}

export interface RecommendationInput {
  actions: RecommendationAction[];
  checkIns: RecommendationCheckIn[];
  focusAreas: string[];
  tracks: RecommendationTrack[];
  now?: Date;
}

const FOCUS_PROGRAMMES: Array<{ areas: string[]; match: RegExp }> = [
  { areas: ['mind_wont_switch_off'], match: /overthinking|anxiety/i },
  { areas: ['burnt_out', 'everything_heavier'], match: /burnout|stress/i },
  { areas: ['not_good_enough', 'low_confidence', 'too_hard_on_myself'], match: /self.confidence|comfortable with yourself/i },
  { areas: ['sleep', 'cant_sleep'], match: /sleep/i },
];

const FOCUS_GUIDES: Array<{ areas: string[]; guideId: string }> = [
  { areas: ['mind_wont_switch_off'], guideId: 'thinking-traps' },
  { areas: ['burnt_out', 'everything_heavier'], guideId: 'burnout-rest' },
  { areas: ['not_good_enough', 'low_confidence', 'too_hard_on_myself'], guideId: 'self-compassion' },
  { areas: ['grieving_someone', 'breakup_or_divorce'], guideId: 'grief-process' },
];

function safeLocalRoute(route: string | null): route is string {
  return Boolean(route && route.startsWith('/') && !route.startsWith('//'));
}

/**
 * Deterministic suggestions backed by a visible, dated reason. No score,
 * diagnosis, causal claim, or recommendation is invented when data is absent.
 */
export function buildPersonalRecommendations(input: RecommendationInput, say: Say = inEnglish): PersonalRecommendation[] {
  const recommendations: PersonalRecommendation[] = [];
  const usedRoutes = new Set<string>();
  const add = (recommendation: PersonalRecommendation) => {
    if (!safeLocalRoute(recommendation.to) || usedRoutes.has(recommendation.to)) return;
    usedRoutes.add(recommendation.to);
    recommendations.push(recommendation);
  };

  const helpful = input.actions
    .filter((action) => action.found_helpful === true && action.action_title && safeLocalRoute(action.route))
    .sort((a, b) => b.completed_at.localeCompare(a.completed_at))[0];
  if (helpful?.action_title && helpful.route) {
    add({
      id: `helpful-${helpful.completed_at}-${helpful.route}`,
      title: say(helpful.action_title),
      reason: say('You marked this helpful on {{date}}.', { date: new Date(helpful.completed_at).toLocaleDateString(dateLanguage()) }),
      to: helpful.route,
      kind: 'again',
    });
  }

  const focusSet = new Set(input.focusAreas);
  for (const rule of FOCUS_PROGRAMMES) {
    if (!rule.areas.some((area) => focusSet.has(area))) continue;
    const track = input.tracks.find((candidate) => rule.match.test(candidate.name));
    if (track) {
      add({
        id: `focus-programme-${track.id}`,
        title: track.name,
        reason: say('A programme related to a focus area you chose.'),
        to: `/tracks?trackId=${encodeURIComponent(track.id)}`,
        kind: 'programme',
      });
      break;
    }
  }

  const lowSleep = input.checkIns.filter((entry) => typeof entry.sleep_quality_int === 'number' && entry.sleep_quality_int <= 2);
  const hour = (input.now ?? new Date()).getHours();
  if (lowSleep.length >= 2) {
    add({
      id: 'recent-sleep-support',
      title: hour >= 18 || hour < 5 ? say('Sleep sounds and wind-downs') : say('When sleep feels difficult'),
      reason: say('Recent check-ins where you rated sleep 2 or lower out of 5: {{number}}', { number: lowSleep.length }),
      to: hour >= 18 || hour < 5 ? '/toolkit?view=sounds' : '/library?guide=sleep',
      kind: 'sleep',
    });
  }

  const latestWriting = [...input.checkIns]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((entry) => entry.reflection_text || entry.opening_answer || entry.one_sentence)
    .find((text) => text?.trim());
  const action = getRecommendedActions(latestWriting).find((candidate) => candidate.isLibraryGuide);
  if (action) {
    add({
      id: action.key,
      title: action.rawLabel,
      reason: say('A short read related to something you wrote recently.'),
      to: action.to,
      kind: 'read',
    });
  }

  for (const rule of FOCUS_GUIDES) {
    if (recommendations.length >= 3) break;
    if (!rule.areas.some((area) => focusSet.has(area))) continue;
    const actionForFocus = getRecommendedActions(
      rule.guideId === 'thinking-traps' ? 'overthinking' :
        rule.guideId === 'burnout-rest' ? 'burnout' :
          rule.guideId === 'self-compassion' ? 'not good enough' : '',
    ).find((candidate) => candidate.isLibraryGuide);
    if (actionForFocus) {
      add({
        id: `focus-${rule.guideId}`,
        title: actionForFocus.rawLabel,
        reason: say('A short read related to a focus area you chose.'),
        to: actionForFocus.to,
        kind: 'read',
      });
    }
  }

  return recommendations.slice(0, 3);
}
