// Maps a user's Focus Areas to a personalised "first journey" — a Companion,
// a skill route, a Circle filter, and a label per step. Single source of truth
// for GettingStartedChecklist, WelcomeCard headline, and the completion screen.

import type { LifeExperienceGroup } from '@/lib/lifeExperiences';
import { derivedGroupsFromIds } from '@/lib/focusLens';

export interface FocusJourney {
  /** Short human label, e.g. "anxiety", "grief", "burnout". */
  themeLabel: string;
  /** Headline used by Start Here, e.g. "Built around anxiety". */
  builtAround: string;
  companion: { id: string; route: string; label: string; description: string };
  skill:     { route: string; label: string; description: string };
  circle:    { route: string; label: string; description: string };
  journal:   { route: string; label: string; description: string };
}

// Group → companion id (string id from src/data/companions.ts), with route/labels.
// We choose the most evocative companion per group.
const GROUP_JOURNEY: Record<LifeExperienceGroup, FocusJourney> = {
  daily_life_and_self: {
    themeLabel: 'overwhelm',
    builtAround: 'overwhelm and a busy mind',
    companion: { id: 'co-stress-soft-landing', route: '/companions/co-stress-soft-landing', label: 'Meet your Overwhelm Companion', description: 'A few minutes to slow a busy nervous system.' },
    skill:     { route: '/tools', label: 'Try a 2-minute grounding reset', description: 'A short skill to bring the body down.' },
    circle:    { route: '/circles', label: 'Find a Circle for what you carry', description: 'People navigating something similar.' },
    journal:   { route: '/journal?compose=1', label: 'Write what is loudest right now', description: 'Get one thought out of your head.' },
  },
  relationships: {
    themeLabel: 'relationships',
    builtAround: 'a relationship that is weighing on you',
    companion: { id: 'co-friendship-fade', route: '/companions/co-friendship-fade', label: 'Meet your Relationships Companion', description: 'A guided read for relationship strain.' },
    skill:     { route: '/tools', label: 'Try a settling skill before a hard conversation', description: 'A short body-first reset.' },
    circle:    { route: '/circles', label: 'Join a Relationships Circle', description: 'Others navigating similar dynamics.' },
    journal:   { route: '/journal?compose=1', label: 'Write what you wish you could say', description: 'A private place for the unsaid.' },
  },
  loss_and_change: {
    themeLabel: 'grief and change',
    builtAround: 'grief and change',
    companion: { id: 'co-grief-waves', route: '/companions/co-grief-waves', label: 'Meet your Grief Companion', description: 'Grief comes in waves, not stages.' },
    skill:     { route: '/tools', label: 'Try a soothing breath skill', description: 'A small kindness for a heavy body.' },
    circle:    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who understand the weight.' },
    journal:   { route: '/journal?compose=1', label: 'Write a letter you will not send', description: 'A safe place for what hurts.' },
  },
  identity_and_meaning: {
    themeLabel: 'self-worth',
    builtAround: 'identity and self-worth',
    companion: { id: 'co-who-am-i-now', route: '/companions/co-who-am-i-now', label: 'Meet your Self-Worth Companion', description: 'A guided read for the question of "who am I now?".' },
    skill:     { route: '/tools', label: 'Try a self-compassion skill', description: 'A short pattern for the inner critic.' },
    circle:    { route: '/circles', label: 'Join an Identity Circle', description: 'Others rebuilding a sense of self.' },
    journal:   { route: '/journal?compose=1', label: 'Write the kinder version of today', description: 'A small reframe in your own words.' },
  },
  work_and_money: {
    themeLabel: 'burnout',
    builtAround: 'work pressure and burnout',
    companion: { id: 'co-work-burnout', route: '/companions/co-work-burnout', label: 'Meet your Burnout Companion', description: 'A pause between meetings.' },
    skill:     { route: '/tools', label: 'Try a 2-minute work reset', description: 'A short skill between tasks.' },
    circle:    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People carrying the same pressure.' },
    journal:   { route: '/journal?compose=1', label: 'Write what you are actually carrying at work', description: 'Get it out of your head and onto the page.' },
  },
  trauma_and_past: {
    themeLabel: 'the past',
    builtAround: 'things from your past still showing up',
    companion: { id: 'co-old-stuff-coming-up', route: '/companions/co-old-stuff-coming-up', label: 'Meet your Grounding Companion', description: 'When old things start coming up again.' },
    skill:     { route: '/tools', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A short skill to come back to now.' },
    circle:    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People learning to feel safe again.' },
    journal:   { route: '/journal?compose=1', label: 'Write one line about what came up', description: 'You do not have to explain it all.' },
  },
  parenthood: {
    themeLabel: 'parenthood',
    builtAround: 'parenting and the weight of it',
    companion: { id: 'co-parenting-hard-day', route: '/companions/co-parenting-hard-day', label: 'Meet your Parenting Companion', description: 'A hard parenting day does not mean a bad parent.' },
    skill:     { route: '/tools', label: 'Try a 2-minute reset between roles', description: 'A small skill before the next moment.' },
    circle:    { route: '/circles', label: 'Join a Parenting Circle', description: 'People doing the same hard work.' },
    journal:   { route: '/journal?compose=1', label: 'Write the version of today nobody saw', description: 'A private record, just for you.' },
  },
  big_life_moments: {
    themeLabel: 'change',
    builtAround: 'a chapter that is shifting',
    companion: { id: 'co-big-decision', route: '/companions/co-big-decision', label: 'Meet your Transitions Companion', description: 'A guided read for a big decision.' },
    skill:     { route: '/tools', label: 'Try a clarity skill', description: 'A short way to slow the noise.' },
    circle:    { route: '/circles', label: 'Join a Transitions Circle', description: 'People moving through change too.' },
    journal:   { route: '/journal?compose=1', label: 'Write what is changing and what is not', description: 'A small map of the moment.' },
  },
  hidden_struggles: {
    themeLabel: 'what you carry quietly',
    builtAround: 'the things you have kept inside',
    companion: { id: 'co-meaning', route: '/companions/co-meaning', label: 'Meet a Companion for what you carry quietly', description: 'A guided read for what stays unsaid.' },
    skill:     { route: '/tools', label: 'Try a gentle grounding skill', description: 'A safe step back into your body.' },
    circle:    { route: '/circles', label: 'Find a Circle of people who understand', description: 'You do not have to carry it alone.' },
    journal:   { route: '/journal?compose=1', label: 'Write what you have not told anyone', description: 'A private place for the unsaid.' },
  },
};

const DEFAULT_JOURNEY: FocusJourney = {
  themeLabel: 'support',
  builtAround: 'what matters to you',
  companion: { id: 'co-stress-soft-landing', route: '/companions', label: 'Meet a Companion', description: 'Guided support for difficult thoughts and feelings.' },
  skill:     { route: '/tools', label: 'Try a grounding skill', description: 'A 2-minute reset for the body.' },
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
  // Pick the group with the most ids matching it
  const counts = new Map<LifeExperienceGroup, number>();
  groups.forEach((g) => counts.set(g, 0));
  // Lightweight tally via re-derivation per id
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
