// Life-experience taxonomy. Plain-English experiences people actually live through,
// not clinical labels. Drives onboarding, adaptive check-in prompts, and content filters.

export type LifeExperienceGroup =
  | 'daily_life_and_self'
  | 'relationships'
  | 'loss_and_change'
  | 'identity_and_meaning'
  | 'work_and_money'
  | 'trauma_and_past'
  | 'parenthood'
  | 'big_life_moments'
  | 'health_and_body'
  | 'mind_and_focus';

export interface LifeExperienceItem {
  id: string;
  label: string;
}

export interface LifeExperienceGroupDef {
  id: LifeExperienceGroup;
  title: string;
  subtitle: string;
  items: LifeExperienceItem[];
}

export const LIFE_EXPERIENCE_GROUPS: LifeExperienceGroupDef[] = [
  {
    id: 'daily_life_and_self',
    title: 'Daily life and self',
    subtitle: 'What\'s in the room with you most days',
    items: [
      { id: 'stress_wont_switch_off', label: "Stress that won't switch off" },
      { id: 'sleep_stopped_working', label: "Sleep that's stopped working" },
      { id: 'feeling_stuck_or_numb', label: 'Feeling stuck or numb' },
      { id: 'not_feeling_like_myself', label: "Not feeling like myself" },
      { id: 'burnout', label: 'Burnout' },
      { id: 'anger', label: "Anger I don't know what to do with" },
    ],
  },
  {
    id: 'relationships',
    title: 'Relationships',
    subtitle: 'The people who shape your days',
    items: [
      { id: 'friendship_ending', label: "A friendship that's ended or is fading" },
      { id: 'unsure_about_partner', label: "A partner I'm not sure about" },
      { id: 'breakup_or_divorce', label: 'A breakup or divorce' },
      { id: 'newly_single', label: 'Being newly single' },
      { id: 'family_conflict', label: 'Conflict with family' },
      { id: 'caring_for_someone', label: "Caring for someone who's struggling" },
    ],
  },
  {
    id: 'loss_and_change',
    title: 'Loss and change',
    subtitle: 'Something that left a mark',
    items: [
      { id: 'grief', label: 'Grief — recent or old' },
      { id: 'pregnancy_loss', label: 'A miscarriage or pregnancy loss' },
      { id: 'a_diagnosis', label: 'A diagnosis (mine or someone I love)' },
      { id: 'parent_ageing_or_dying', label: 'A parent ageing or dying' },
      { id: 'friend_who_passed', label: 'A friend who passed' },
      { id: 'leaving_home', label: 'Leaving home' },
    ],
  },
  {
    id: 'identity_and_meaning',
    title: 'Identity and meaning',
    subtitle: 'Who you are, who you\'re becoming',
    items: [
      { id: 'sexuality_or_gender', label: 'Questioning sexuality or gender' },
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
    subtitle: 'The pressures you carry to work',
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
      { id: 'never_told_anyone', label: "Things I've never told anyone" },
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

// ----- Cross-app helpers -----

// Reverse lookup: itemId -> group, built once.
const ITEM_TO_GROUP: Record<string, LifeExperienceGroup> = (() => {
  const map: Record<string, LifeExperienceGroup> = {};
  LIFE_EXPERIENCE_GROUPS.forEach((g) =>
    g.items.forEach((i) => {
      map[i.id] = g.id;
    }),
  );
  return map;
})();

/**
 * Accept any historical shape stored in profiles.life_experiences and return
 * the canonical grouped shape. Tolerates:
 *  - null / undefined / non-array
 *  - legacy flat string[] of item ids
 *  - canonical UserLifeExperience[]
 */
export function normaliseLifeExperiences(raw: unknown): UserLifeExperience[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];

  // Canonical grouped shape
  if (typeof raw[0] === 'object' && raw[0] !== null && 'group' in (raw[0] as any)) {
    return (raw as any[])
      .filter((e) => e && typeof e.group === 'string' && Array.isArray(e.items))
      .map((e) => ({
        group: e.group as LifeExperienceGroup,
        items: (e.items as string[]).filter(Boolean),
      }))
      .filter((e) => e.items.length > 0);
  }

  // Legacy flat string[] — re-group via taxonomy
  if (typeof raw[0] === 'string') {
    const grouped = new Map<LifeExperienceGroup, Set<string>>();
    (raw as string[]).forEach((itemId) => {
      const group = ITEM_TO_GROUP[itemId];
      if (!group) return;
      if (!grouped.has(group)) grouped.set(group, new Set());
      grouped.get(group)!.add(itemId);
    });
    return Array.from(grouped.entries()).map(([group, items]) => ({
      group,
      items: Array.from(items),
    }));
  }

  return [];
}

/** Flat list of selected item ids — for chips, matching, etc. */
export function flattenItemIds(raw: unknown): string[] {
  return normaliseLifeExperiences(raw).flatMap((e) => e.items);
}

/** Single source of truth: has the user told us anything? */
export function hasAnyExperience(raw: unknown): boolean {
  return flattenItemIds(raw).length > 0;
}
