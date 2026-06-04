// Focus Areas taxonomy v2 — 32 plain-language life experiences in 8 groups.
// Drives onboarding, home greeting, Moments ordering, check-in prompts,
// Thera AI greeting, and pre-session digest.

export type LifeExperienceGroup =
  | 'daily_life_and_self'
  | 'relationships'
  | 'loss_and_change'
  | 'identity_and_meaning'
  | 'work_and_money'
  | 'trauma_and_past'
  | 'parenthood'
  | 'big_life_moments'
  | 'hidden_struggles';

export interface LifeExperienceItem {
  id: string;
  label: string;
}

export interface LifeExperienceGroupDef {
  id: LifeExperienceGroup;
  title: string;
  subtitle?: string;
  items: LifeExperienceItem[];
}

export const LIFE_EXPERIENCE_GROUPS: LifeExperienceGroupDef[] = [
  {
    id: 'daily_life_and_self',
    title: 'Daily life and self',
    subtitle: "What's in the room with you most days",
    items: [
      { id: 'mind_wont_switch_off', label: "My mind feels busy and won't switch off" },
      { id: 'cant_switch_mind_off', label: "I can't switch my mind off" },
      { id: 'overthinking_everything', label: "I'm overthinking everything" },
      { id: 'everything_heavier', label: 'Everything feels heavier than it should' },
      { id: 'everything_too_much', label: 'Everything feels too much' },
      { id: 'feel_overwhelmed', label: 'I feel overwhelmed' },
      { id: 'feel_stuck', label: 'I feel stuck' },
      { id: 'feel_numb', label: 'I feel numb' },
      { id: 'dont_know_what_feeling', label: "I don't know what I'm feeling" },
      { id: 'emotionally_exhausted', label: 'I feel emotionally exhausted' },
      { id: 'struggling_to_cope', label: "I'm struggling to cope" },
      { id: 'not_feeling_like_myself', label: "I'm not feeling like myself" },
      { id: 'burnt_out', label: "I'm burnt out" },
      { id: 'sleep_stopped_working', label: 'Sleep has stopped working' },
      { id: 'anger_dont_know', label: "I have anger I don't know what to do with" },
    ],
  },
  {
    id: 'relationships',
    title: 'Relationships',
    subtitle: 'The people who shape your days',
    items: [
      { id: 'friendship_ending', label: "A friendship that's ended or fading" },
      { id: 'unsure_about_partner', label: "A partner I'm not sure about" },
      { id: 'breakup_or_divorce', label: 'A breakup or divorce' },
      { id: 'conflict_with_family', label: 'Conflict with family' },
      { id: 'caring_for_someone', label: "Caring for someone who's struggling" },
    ],
  },
  {
    id: 'loss_and_change',
    title: 'Loss and change',
    subtitle: 'Something that left a mark',
    items: [
      { id: 'grieving_someone', label: "I'm grieving someone or something" },
      { id: 'pregnancy_loss', label: 'A miscarriage or pregnancy loss' },
      { id: 'a_diagnosis', label: 'A diagnosis (mine or someone I love)' },
      { id: 'parent_ageing_or_dying', label: 'A parent ageing or dying' },
    ],
  },
  {
    id: 'identity_and_meaning',
    title: 'Identity and meaning',
    subtitle: "Who you are, who you're becoming",
    items: [
      { id: 'sexuality_or_gender', label: 'Questioning my sexuality or gender' },
      { id: 'faith_shift', label: 'A faith crisis or shift' },
      { id: 'lost_about_direction', label: 'Feeling lost about what to do with my life' },
      { id: 'imposter_syndrome', label: 'Imposter syndrome' },
      { id: 'body_image', label: 'Body image' },
      { id: 'coming_to_terms', label: 'Coming to terms with my past' },
    ],
  },
  {
    id: 'work_and_money',
    title: 'Work and money',
    subtitle: 'The pressures you carry into the week',
    items: [
      { id: 'toxic_workplace', label: 'A toxic workplace' },
      { id: 'job_loss_or_change', label: 'Job loss or career change' },
      { id: 'money_stress', label: 'Money stress' },
      { id: 'trapped_in_work', label: 'Feeling trapped in my work' },
    ],
  },
  {
    id: 'trauma_and_past',
    title: 'Trauma and past',
    subtitle: 'Things that still hold weight',
    items: [
      { id: 'childhood_still_affects', label: 'Childhood that still affects me' },
      { id: 'specific_event_unhealed', label: "A specific event that hasn't healed" },
      { id: 'repeating_patterns', label: 'Patterns I keep repeating' },
    ],
  },
  {
    id: 'parenthood',
    title: 'Parenthood',
    subtitle: 'The weight of raising someone',
    items: [
      { id: 'new_baby', label: 'A new baby and the weight of it' },
      { id: 'losing_touch_with_teenager', label: "A teenager I'm losing touch with" },
      { id: 'parenting_through_healing', label: 'Parenting through my own healing' },
    ],
  },
  {
    id: 'big_life_moments',
    title: 'Big life moments',
    subtitle: 'Chapters that have shifted',
    items: [
      { id: 'move_country_or_city', label: 'A move to a new country or city' },
      { id: 'new_chapter_unready', label: "A new chapter I'm not ready for" },
      { id: 'annual_anniversary', label: 'An anniversary that hits every year' },
    ],
  },
];

export interface UserLifeExperience {
  group: LifeExperienceGroup;
  items: string[];
}

export const getGroupDef = (id: LifeExperienceGroup) =>
  LIFE_EXPERIENCE_GROUPS.find((g) => g.id === id);

export const getItemLabel = (groupId: LifeExperienceGroup, itemId: string) =>
  getGroupDef(groupId)?.items.find((i) => i.id === itemId)?.label ?? itemId;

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

/** Plain-language summary line for the therapist digest. */
export function describeFocusAreas(ids: string[], customEntries: string[] = []): string {
  const labels = ids.map((id) => {
    const g = ITEM_TO_GROUP[id];
    return g ? getItemLabel(g, id).toLowerCase() : null;
  }).filter((s): s is string => !!s);
  const all = [...labels, ...customEntries.map((s) => s.toLowerCase())];
  if (all.length === 0) return '';
  if (all.length === 1) return all[0];
  if (all.length === 2) return `${all[0]} and ${all[1]}`;
  return `${all.slice(0, -1).join(', ')}, and ${all[all.length - 1]}`;
}
