// Maps a user's Focus Areas to a personalised "first journey" — a skill,
// a Circle filter, and a label per step. Single source of truth for
// GettingStartedChecklist, WelcomeCard headline, and the completion screen.

import type { LifeExperienceGroup } from '@/lib/lifeExperiences';
import { derivedGroupsFromIds } from '@/lib/focusLens';

export interface FocusJourney {
  /** Short human label, e.g. "anxiety", "grief", "burnout". */
  themeLabel: string;
  /** Headline used by Start Here, e.g. "Built around anxiety". */
  builtAround: string;
  skill:     { route: string; label: string; description: string };
  circle:    { route: string; label: string; description: string };
  journal:   { route: string; label: string; description: string };
}

const GROUP_JOURNEY: Record<LifeExperienceGroup, FocusJourney> = {
  daily_life_and_self: {
    themeLabel: 'overwhelm',
    builtAround: 'overwhelm and a busy mind',
    skill:     { route: '/moments/ground', label: 'Try a 2-minute grounding reset', description: 'A short skill to bring the body down.' },
    circle:    { route: '/circles', label: 'Find a Circle for what you carry', description: 'People navigating something similar.' },
    journal:   { route: '/journal?compose=1', label: 'Write what is loudest right now', description: 'Get one thought out of your head.' },
  },
  relationships: {
    themeLabel: 'relationships',
    builtAround: 'a relationship that is weighing on you',
    skill:     { route: '/moments/ground', label: 'Try a settling skill before a hard conversation', description: 'A short body-first reset.' },
    circle:    { route: '/circles', label: 'Join a Relationships Circle', description: 'Others navigating similar dynamics.' },
    journal:   { route: '/journal?compose=1', label: 'Write what you wish you could say', description: 'A private place for the unsaid.' },
  },
  loss_and_change: {
    themeLabel: 'grief and change',
    builtAround: 'grief and change',
    skill:     { route: '/moments/ground', label: 'Try a soothing breath skill', description: 'A small kindness for a heavy body.' },
    circle:    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who understand the weight.' },
    journal:   { route: '/journal?compose=1', label: 'Write a letter you will not send', description: 'A safe place for what hurts.' },
  },
  identity_and_meaning: {
    themeLabel: 'self-worth',
    builtAround: 'identity and self-worth',
    skill:     { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A short pattern for the inner critic.' },
    circle:    { route: '/circles', label: 'Join an Identity Circle', description: 'Others rebuilding a sense of self.' },
    journal:   { route: '/journal?compose=1', label: 'Write the kinder version of today', description: 'A small reframe in your own words.' },
  },
  work_and_money: {
    themeLabel: 'burnout',
    builtAround: 'work pressure and burnout',
    skill:     { route: '/moments/ground', label: 'Try a 2-minute work reset', description: 'A short skill between tasks.' },
    circle:    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People carrying the same pressure.' },
    journal:   { route: '/journal?compose=1', label: 'Write what you are actually carrying at work', description: 'Get it out of your head and onto the page.' },
  },
  trauma_and_past: {
    themeLabel: 'the past',
    builtAround: 'things from your past still showing up',
    skill:     { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A short skill to come back to now.' },
    circle:    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People learning to feel safe again.' },
    journal:   { route: '/journal?compose=1', label: 'Write one line about what came up', description: 'You do not have to explain it all.' },
  },
  parenthood: {
    themeLabel: 'parenthood',
    builtAround: 'parenting and the weight of it',
    skill:     { route: '/moments/ground', label: 'Try a 2-minute reset between roles', description: 'A small skill before the next moment.' },
    circle:    { route: '/circles', label: 'Join a Parenting Circle', description: 'People doing the same hard work.' },
    journal:   { route: '/journal?compose=1', label: 'Write the version of today nobody saw', description: 'A private record, just for you.' },
  },
  big_life_moments: {
    themeLabel: 'change',
    builtAround: 'a chapter that is shifting',
    skill:     { route: '/moments/ground', label: 'Try a clarity skill', description: 'A short way to slow the noise.' },
    circle:    { route: '/circles', label: 'Join a Transitions Circle', description: 'People moving through change too.' },
    journal:   { route: '/journal?compose=1', label: 'Write what is changing and what is not', description: 'A small map of the moment.' },
  },
  hidden_struggles: {
    themeLabel: 'what you carry quietly',
    builtAround: 'the things you have kept inside',
    skill:     { route: '/moments/ground', label: 'Try a gentle grounding skill', description: 'A safe step back into your body.' },
    circle:    { route: '/circles', label: 'Find a Circle of people who understand', description: 'You do not have to carry it alone.' },
    journal:   { route: '/journal?compose=1', label: 'Write what you have not told anyone', description: 'A private place for the unsaid.' },
  },
};

const DEFAULT_JOURNEY: FocusJourney = {
  themeLabel: 'support',
  builtAround: 'what matters to you',
  skill:     { route: '/moments/ground', label: 'Try a grounding skill', description: 'A 2-minute reset for the body.' },
  circle:    { route: '/circles', label: 'Explore a Circle', description: 'Find people on a similar path.' },
  journal:   { route: '/journal?compose=1', label: 'Write a journal entry', description: 'Get one thought out of your head.' },
};

/**
 * Resolve the journey to use based on the user's focus area ids.
 * Picks the group with the most selected items (first wins on ties).
 */
export function resolveFocusJourney(activeIds: string[]): FocusJourney {
  if (!activeIds.length) return DEFAULT_JOURNEY;
  const groups = derivedGroupsFromIds(activeIds);
  if (!groups.length) return DEFAULT_JOURNEY;
  const counts = new Map<LifeExperienceGroup, number>();
  groups.forEach((g) => counts.set(g, 0));
  activeIds.forEach((id) => {
    const g = derivedGroupsFromIds([id])[0];
    if (g) counts.set(g, (counts.get(g) ?? 0) + 1);
  });
  let topGroup: LifeExperienceGroup = groups[0];
  let topCount = -1;
  counts.forEach((v, k) => {
    if (v > topCount) { topCount = v; topGroup = k; }
  });
  return GROUP_JOURNEY[topGroup] ?? DEFAULT_JOURNEY;
}
