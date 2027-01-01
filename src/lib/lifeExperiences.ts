// Focus Areas taxonomy v2 — plain-language life experiences in 9 groups.
// Drives onboarding, home greeting, Moments ordering, check in prompts,
// Thera AI greeting, and before your session digest.
//
// This file holds only ids and structure — every user-facing label, group
// title and subtitle lives in the `lifeExperiences` i18n namespace
// (src/i18n/locales/<lang>/lifeExperiences.json) and is looked up with the
// accessor functions below, which take the caller's `t` so the same taxonomy
// renders correctly in every supported language.

import type { TFunction } from 'i18next';

export type LifeExperienceGroup =
  | 'daily_life_and_self'
  | 'relationships'
  | 'loss_and_change'
  | 'identity_and_meaning'
  | 'work_and_money'
  | 'trauma_and_past'
  | 'parenthood'
  | 'big_life_moments'
  | 'hidden_struggles'
  | 'anxiety_and_fear'
  | 'health_and_body'
  | 'habits_and_coping'
  | 'belonging_and_identity';

/** "I hurt myself when things get too much": shown with a route to human help, never AI advice. */
export const SELF_HARM_ITEM_ID = 'hurt_myself_when_too_much';

export interface LifeExperienceItem {
  id: string;
}

export interface LifeExperienceGroupDef {
  id: LifeExperienceGroup;
  items: LifeExperienceItem[];
}

export const LIFE_EXPERIENCE_GROUPS: LifeExperienceGroupDef[] = [
  {
    id: 'daily_life_and_self',
    items: [
      { id: 'mind_wont_switch_off' },
      { id: 'cant_switch_mind_off' },
      { id: 'overthinking_everything' },
      { id: 'everything_heavier' },
      { id: 'everything_too_much' },
      { id: 'feel_overwhelmed' },
      { id: 'feel_stuck' },
      { id: 'feel_numb' },
      { id: 'dont_know_what_feeling' },
      { id: 'emotionally_exhausted' },
      { id: 'struggling_to_cope' },
      { id: 'not_feeling_like_myself' },
      { id: 'burnt_out' },
      { id: 'sleep_stopped_working' },
      { id: 'anger_dont_know' },
    ],
  },
  {
    id: 'relationships',
    items: [
      { id: 'friendship_ending' },
      { id: 'unsure_about_partner' },
      { id: 'breakup_or_divorce' },
      { id: 'conflict_with_family' },
      { id: 'caring_for_someone' },
      { id: 'feel_lonely' },
      { id: 'dont_feel_understood' },
      { id: 'someone_let_me_down' },
      { id: 'struggling_to_trust' },
      { id: 'keep_people_at_distance' },
      { id: 'disconnected_from_people' },
      { id: 'worried_about_relationship' },
      { id: 'miss_someone' },
    ],
  },
  {
    id: 'loss_and_change',
    items: [
      { id: 'grieving_someone' },
      { id: 'pregnancy_loss' },
      { id: 'a_diagnosis' },
      { id: 'parent_ageing_or_dying' },
      { id: 'struggling_to_move_on' },
      { id: 'major_change_affected_me' },
      { id: 'finding_change_difficult' },
      { id: 'miss_how_things_were' },
    ],
  },
  {
    id: 'identity_and_meaning',
    items: [
      { id: 'sexuality_or_gender' },
      { id: 'faith_shift' },
      { id: 'lost_about_direction' },
      { id: 'imposter_syndrome' },
      { id: 'body_image' },
      { id: 'coming_to_terms' },
      { id: 'not_good_enough' },
      { id: 'low_confidence' },
      { id: 'comparing_myself' },
      { id: 'too_hard_on_myself' },
      { id: 'feel_like_failure' },
      { id: 'dont_know_who_i_am' },
      { id: 'feel_lost' },
    ],
  },
  {
    id: 'work_and_money',
    items: [
      { id: 'toxic_workplace' },
      { id: 'job_loss_or_change' },
      { id: 'money_stress' },
      { id: 'trapped_in_work' },
      { id: 'work_stressing_me' },
      { id: 'hate_my_job' },
      { id: 'worried_about_money' },
      { id: 'struggling_motivation' },
      { id: 'pressure_to_succeed' },
      { id: 'unsure_about_future' },
    ],
  },
  {
    id: 'trauma_and_past',
    items: [
      { id: 'childhood_still_affects' },
      { id: 'specific_event_unhealed' },
      { id: 'repeating_patterns' },
      { id: 'past_still_affects_me' },
      { id: 'replaying_things' },
      { id: 'cant_let_something_go' },
      { id: 'dont_feel_emotionally_safe' },
    ],
  },
  {
    id: 'parenthood',
    items: [
      { id: 'new_baby' },
      { id: 'losing_touch_with_teenager' },
      { id: 'parenting_through_healing' },
      { id: 'co_parenting_hard' },
      { id: 'worried_about_my_child' },
      { id: 'feel_like_failing_parent' },
      { id: 'no_time_for_myself' },
    ],
  },
  {
    id: 'big_life_moments',
    items: [
      { id: 'move_country_or_city' },
      { id: 'new_chapter_unready' },
      { id: 'annual_anniversary' },
      { id: 'difficult_decision' },
      { id: 'uncertain_about_future' },
      { id: 'life_not_where_thought' },
      { id: 'everything_changing_at_once' },
      { id: 'starting_a_new_job' },
      { id: 'getting_married_or_engaged' },
      { id: 'becoming_a_parent' },
    ],
  },
  {
    id: 'anxiety_and_fear',
    items: [
      { id: 'panic_attacks' },
      { id: 'health_worries' },
      { id: 'social_situations_anxious' },
      { id: 'on_edge_most_of_time' },
      { id: 'avoid_what_scares_me' },
      { id: 'afraid_something_bad' },
    ],
  },
  {
    id: 'health_and_body',
    items: [
      { id: 'long_term_illness_or_pain' },
      { id: 'body_working_against_me' },
      { id: 'recovering_from_illness' },
      { id: 'eating_hard_to_manage' },
      { id: 'tired_all_the_time' },
      { id: 'hormones_affecting_mood' },
    ],
  },
  {
    id: 'habits_and_coping',
    items: [
      { id: 'drinking_more_than_id_like' },
      { id: 'cant_stop_scrolling' },
      { id: 'food_to_cope' },
      { id: 'habit_to_break' },
      { id: 'keep_putting_off' },
      { id: 'hurt_myself_when_too_much' },
    ],
  },
  {
    id: 'belonging_and_identity',
    items: [
      { id: 'dont_belong_anywhere' },
      { id: 'racism_or_discrimination' },
      { id: 'far_from_home' },
      { id: 'might_be_neurodivergent' },
      { id: 'diagnosed_adhd_or_autism' },
      { id: 'feel_different' },
    ],
  },
  {
    id: 'hidden_struggles',
    items: [
      { id: 'keeping_to_myself' },
      { id: 'havent_told_anyone' },
      { id: 'carrying_a_secret' },
      { id: 'ashamed_of_something' },
      { id: 'dont_know_who_to_talk_to' },
      { id: 'alone_in_this' },
      { id: 'pretending_im_fine' },
      { id: 'scared_to_be_judged' },
      { id: 'thoughts_that_scare_me' },
    ],
  },
];

/** Shown first at sign-up, before any heading, so most people can choose in one tap. */
export const COMMON_EXPERIENCES: ReadonlyArray<{ group: LifeExperienceGroup; id: string }> = [
  { group: 'daily_life_and_self', id: 'feel_overwhelmed' },
  { group: 'daily_life_and_self', id: 'mind_wont_switch_off' },
  { group: 'daily_life_and_self', id: 'sleep_stopped_working' },
  { group: 'daily_life_and_self', id: 'everything_heavier' },
  { group: 'relationships', id: 'feel_lonely' },
  { group: 'relationships', id: 'breakup_or_divorce' },
];

export interface UserLifeExperience {
  group: LifeExperienceGroup;
  items: string[];
}

/** Topics a landing-page link can carry (/onboarding?for=sleep), ticked in advance and easy to untick. */
const LINK_TOPICS: Record<string, UserLifeExperience> = {
  sleep: { group: 'daily_life_and_self', items: ['sleep_stopped_working'] },
  'low-mood': { group: 'daily_life_and_self', items: ['everything_heavier'] },
  stress: { group: 'daily_life_and_self', items: ['feel_overwhelmed'] },
  heartbreak: { group: 'relationships', items: ['breakup_or_divorce'] },
};
export const experienceFromLink = (topic: string | null | undefined): UserLifeExperience | null =>
  topic && Object.prototype.hasOwnProperty.call(LINK_TOPICS, topic) ? LINK_TOPICS[topic] : null;

export const getGroupDef = (id: LifeExperienceGroup) =>
  LIFE_EXPERIENCE_GROUPS.find((g) => g.id === id);

/** Translated title for a group, e.g. "Relationships". */
export const getGroupTitle = (t: TFunction, id: LifeExperienceGroup) =>
  t(`lifeExperiences:groups.${id}.title`);

/** Translated one-line subtitle for a group. */
export const getGroupSubtitle = (t: TFunction, id: LifeExperienceGroup) =>
  t(`lifeExperiences:groups.${id}.subtitle`);

export const getItemLabel = (t: TFunction, groupId: LifeExperienceGroup, itemId: string) =>
  getGroupDef(groupId)?.items.some((i) => i.id === itemId)
    ? t(`lifeExperiences:items.${itemId}`)
    : itemId;

// Flat set of every known item id in the taxonomy, built once.
const ITEM_IDS = new Set<string>();
LIFE_EXPERIENCE_GROUPS.forEach((g) => g.items.forEach((i) => ITEM_IDS.add(i.id)));

/** Is this id part of the current taxonomy? Legacy ids should not be shown. */
export const isKnownExperienceId = (id: string) => ITEM_IDS.has(id);

/** Translated label for a focus-area id, falling back to a readable version of the id. */
export const focusAreaLabel = (t: TFunction, id: string) =>
  ITEM_IDS.has(id) ? t(`lifeExperiences:items.${id}`) : id.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

/**
 * The focus area a daily step is for. Steps keep the area's English name,
 * because that is how they are matched, so it is turned back into the person's
 * language here. Anything they typed themselves stays as they typed it.
 */
export const stepAreaLabel = (t: TFunction, area: string) => {
  const id = area.trim().toLowerCase().replace(/ /g, '_');
  const known = STEP_AREA_IDS[id] ?? id;
  return ITEM_IDS.has(known) ? t(`lifeExperiences:items.${known}`) : area;
};
const STEP_AREA_IDS: Record<string, string> = { hurt_myself_when_things_get_too_much: 'hurt_myself_when_too_much' };

// Reverse lookup: itemId -> group, built once
const ITEM_TO_GROUP: Record<string, LifeExperienceGroup> = (() => {
  const map: Record<string, LifeExperienceGroup> = {};
  LIFE_EXPERIENCE_GROUPS.forEach((g) =>
    g.items.forEach((i) => {
      map[i.id] = g.id;
    }),
  );
  return map;
})();

// Legacy id → new id map (covers prior life_experiences ids + old onboarding_goals)
const LEGACY_MAP: Record<string, string> = {
  // old life_experiences ids
  stress_wont_switch_off: 'mind_wont_switch_off',
  overthinking: 'mind_wont_switch_off',
  feeling_stuck_or_numb: 'everything_heavier',
  low_motivation: 'everything_heavier',
  low_level_anxiety: 'mind_wont_switch_off',
  perfectionism: 'mind_wont_switch_off',
  self_criticism: 'not_feeling_like_myself',
  burnout: 'burnt_out',
  anger: 'anger_dont_know',
  cant_leave_relationship: 'unsure_about_partner',
  social_anxiety: 'mind_wont_switch_off',
  lonely_around_people: 'friendship_ending',
  trust_issues: 'specific_event_unhealed',
  family_conflict: 'conflict_with_family',
  grief: 'grieving_someone',
  friend_who_passed: 'grieving_someone',
  pet_loss: 'grieving_someone',
  life_i_didnt_get: 'grieving_someone',
  leaving_home: 'new_chapter_unready',
  estrangement: 'conflict_with_family',
  cultural_identity: 'coming_to_terms',
  returning_or_leaving_faith: 'faith_shift',
  dont_belong_anywhere: 'lost_about_direction',
  starting_over_late: 'new_chapter_unready',
  study_pressure: 'trapped_in_work',
  debt: 'money_stress',
  never_told_anyone: 'specific_event_unhealed',
  sexual_trauma: 'specific_event_unhealed',
  domestic_abuse: 'specific_event_unhealed',
  bullying_echoes: 'specific_event_unhealed',
  medical_trauma: 'a_diagnosis',
  trying_to_conceive: 'parenting_through_healing',
  co_parenting: 'parenting_through_healing',
  estranged_from_child: 'parenting_through_healing',
  getting_married: 'new_chapter_unready',
  becoming_a_carer: 'caring_for_someone',
  retirement: 'new_chapter_unready',
  long_term_condition: 'a_diagnosis',
  chronic_pain_or_fatigue: 'a_diagnosis',
  disordered_eating: 'body_image',
  hormonal_shifts: 'a_diagnosis',
  recovery_after_illness: 'a_diagnosis',
  sleep_disorder: 'sleep_stopped_working',
  suspecting_neurodivergent: 'not_feeling_like_myself',
  recently_diagnosed_neurodivergent: 'a_diagnosis',
  intrusive_thoughts: 'mind_wont_switch_off',
  panic_attacks: 'mind_wont_switch_off',
  ocd_loops: 'mind_wont_switch_off',
  substance_use_worry: 'coming_to_terms',
  compulsive_behaviour: 'coming_to_terms',
  screen_overuse: 'mind_wont_switch_off',
  // old onboarding_goals ids
  anxiety: 'mind_wont_switch_off',
  stress: 'burnt_out',
  depression: 'everything_heavier',
  relationships: 'unsure_about_partner',
  self_worth: 'not_feeling_like_myself',
  focus: 'mind_wont_switch_off',
  life_transitions: 'new_chapter_unready',
};

/** Map a legacy id to a v2 id, or null if no clean match. */
export function mapLegacyFocusAreaToNew(oldId: string): string | null {
  if (ITEM_TO_GROUP[oldId]) return oldId; // already current
  return LEGACY_MAP[oldId] ?? null;
}

/**
 * Normalise any shape historically stored in profiles.life_experiences:
 *  - null / undefined / non-array  → []
 *  - legacy flat string[]          → grouped + legacy-mapped
 *  - canonical UserLifeExperience[]→ legacy-mapped + regrouped
 */
export function normaliseLifeExperiences(raw: unknown): UserLifeExperience[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];

  const flatIds: string[] = [];
  if (typeof raw[0] === 'object' && raw[0] !== null && 'group' in (raw[0] as any)) {
    (raw as any[]).forEach((e) => {
      if (Array.isArray(e?.items)) e.items.forEach((id: string) => id && flatIds.push(id));
    });
  } else if (typeof raw[0] === 'string') {
    (raw as string[]).forEach((id) => id && flatIds.push(id));
  }

  // Map legacy → current and drop unknowns
  const mapped = Array.from(
    new Set(
      flatIds
        .map((id) => mapLegacyFocusAreaToNew(id))
        .filter((id): id is string => !!id && !!ITEM_TO_GROUP[id]),
    ),
  );

  // Regroup
  const grouped = new Map<LifeExperienceGroup, Set<string>>();
  mapped.forEach((id) => {
    const g = ITEM_TO_GROUP[id];
    if (!grouped.has(g)) grouped.set(g, new Set());
    grouped.get(g)!.add(id);
  });
  return Array.from(grouped.entries()).map(([group, items]) => ({
    group,
    items: Array.from(items),
  }));
}

/** Flat list of selected v2 item ids — for matching/ordering. */
export function flattenItemIds(raw: unknown): string[] {
  return normaliseLifeExperiences(raw).flatMap((e) => e.items);
}

/** Has the user told us anything? */
export function hasAnyExperience(raw: unknown): boolean {
  return flattenItemIds(raw).length > 0;
}
