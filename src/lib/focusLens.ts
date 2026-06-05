// Focus lens helpers — turn the user's Focus Areas into a reusable lens
// for scoring/sorting content across the app.

import {
  LIFE_EXPERIENCE_GROUPS,
  type LifeExperienceGroup,
} from '@/lib/lifeExperiences';

// id → parent group, built once
const ITEM_TO_GROUP: Record<string, LifeExperienceGroup> = (() => {
  const map: Record<string, LifeExperienceGroup> = {};
  LIFE_EXPERIENCE_GROUPS.forEach((g) =>
    g.items.forEach((i) => {
      map[i.id] = g.id;
    }),
  );
  return map;
})();

export function derivedGroupsFromIds(ids: string[]): LifeExperienceGroup[] {
  const set = new Set<LifeExperienceGroup>();
  ids.forEach((id) => {
    const g = ITEM_TO_GROUP[id];
    if (g) set.add(g);
  });
  return Array.from(set);
}

export interface FocusLens {
  activeIds: string[];
  activeGroups: LifeExperienceGroup[];
  customEntries: string[];
  hasAny: boolean;
}

/**
 * Score an item by how well its tags overlap with the active lens.
 * Higher = better match. `itemTags` can be a mix of taxonomy ids and group ids.
 */
export function scoreByLens(itemTags: string[] | undefined, lens: FocusLens): number {
  if (!itemTags || itemTags.length === 0) return 0;
  let score = 0;
  const idSet = new Set(lens.activeIds);
  const groupSet = new Set<string>(lens.activeGroups);
  itemTags.forEach((t) => {
    if (idSet.has(t)) score += 2; // exact item match weighs more
    else if (groupSet.has(t)) score += 1;
  });
  return score;
}

/** Stable lens-aware sort: higher score first, original order preserved on ties. */
export function sortByLens<T>(
  items: T[],
  getTags: (item: T) => string[] | undefined,
  lens: FocusLens,
): T[] {
  if (!lens.hasAny) return items;
  return items
    .map((item, idx) => ({ item, idx, score: scoreByLens(getTags(item), lens) }))
    .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
    .map((x) => x.item);
}

export function isMatchedByLens(
  itemTags: string[] | undefined,
  lens: FocusLens,
): boolean {
  return scoreByLens(itemTags, lens) > 0;
}
