import { FOCUS_TOPICS } from './focusTopics';

/** The Library topic closest to each Toolkit topic. */
export const TOOLKIT_TO_LIBRARY: Record<string, string> = {
  anger: 'anger-conflict', 'anxious-now': 'anxiety-fear', 'between-worlds': 'identity-belonging', 'body-food': 'body-image',
  'breakup-betrayal': 'relationships-love', 'caring-for-someone': 'parenting-caregiving', 'check-in-self': 'emotional-regulation',
  'dating-intimacy': 'relationships-love', decisions: 'life-transitions', 'discrimination-bullying': 'discrimination',
  'family-parenting': 'family-childhood', 'fears-panic': 'anxiety-fear', 'fertility-baby-loss': 'grief-loss', 'grief-loss': 'grief-loss',
  'habits-urges': 'habits-compulsions', 'hard-memories': 'trauma-recovery', 'health-pain': 'health-illness', hormones: 'health-illness',
  'identity-belonging': 'identity-belonging', 'life-changes': 'life-transitions', loneliness: 'loneliness-connection', 'low-mood': 'low-mood',
  money: 'money-anxiety', neurodivergence: 'attention-neurodivergence', 'new-habit': 'habits-compulsions',
  'perfectionism-procrastination': 'perfectionism', 'pleasing-others': 'boundaries', 'pregnancy-parenthood': 'parenting-caregiving',
  rejection: 'relationships-love', relationships: 'relationships-love', 'running-empty': 'burnout-recovery',
  'safety-planning': 'professional-help', 'self-worth': 'self-worth', 'sleep-difficulties': 'sleep-rest', 'therapy-prep': 'vulnerability-trust',
  'thought-loop': 'thought-patterns', 'unsafe-relationships': 'professional-help', 'work-study': 'work-purpose',
  'worried-about-someone': 'parenting-caregiving',
};

/** Where the Library has a closer topic than the Toolkit does. */
const CLOSER: Record<string, string> = {
  everything_too_much: 'stress-overwhelm', feel_overwhelmed: 'stress-overwhelm', feel_stuck: 'motivation-stuck',
  struggling_motivation: 'motivation-stuck', keep_putting_off: 'motivation-stuck', not_feeling_like_myself: 'low-mood',
  friendship_ending: 'friendships', struggling_to_trust: 'vulnerability-trust', keep_people_at_distance: 'vulnerability-trust',
  havent_told_anyone: 'vulnerability-trust', dont_know_who_to_talk_to: 'vulnerability-trust', faith_shift: 'meaning-existential',
  lost_about_direction: 'meaning-existential', feel_lost: 'meaning-existential', repeating_patterns: 'destructive-patterns',
  cant_stop_scrolling: 'digital-life', losing_touch_with_teenager: 'parenting-caregiving', parenting_through_healing: 'parenting-caregiving',
  co_parenting_hard: 'parenting-caregiving', worried_about_my_child: 'parenting-caregiving', feel_like_failing_parent: 'parenting-caregiving',
};

/** Few enough to choose from at a glance; the rest are under "All topics". */
const MAX_AREAS = 4;

/** Library topics for someone's focus areas: the closest of each first. */
export function libraryAreasForFocus(focusIds: string[]): string[] {
  const lists = focusIds.map((id) => [CLOSER[id], ...(FOCUS_TOPICS[id]?.exercises ?? []).map((x) => TOOLKIT_TO_LIBRARY[x])].filter(Boolean));
  const ordered = [0, 1, 2, 3].flatMap((i) => lists.map((l) => l[i]).filter(Boolean));
  return [...new Set(ordered)].slice(0, MAX_AREAS);
}
