/** Shared logic for Moment choice steps: several picks plus "Something else". */

export interface ChoiceAwareStep {
  forOption?: number[];
  onlyFor?: number[];
}

export const OWN_SEPARATOR = '; ';

/** Options whose keywords appear in what someone wrote themselves. */
export function matchOwnWords(text: string, keywords: string[][] | undefined): number[] {
  const lower = ` ${text.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ')} `;
  if (!keywords || !lower.trim()) return [];
  return keywords.flatMap((words, i) => (words.some((w) => lower.includes(` ${w.toLowerCase()}`)) ? [i] : []));
}

/**
 * The steps after a choice, in the order that helps most: steps serving the
 * chosen (or written-in) options first, in the order those were chosen,
 * then the rest. Steps marked onlyFor are dropped unless their option is chosen.
 */
export function orderStepsForChoice<T extends ChoiceAwareStep>(steps: T[], choiceIndex: number, chosen: number[], tags?: string[]): (T & { tag?: string })[] {
  if (choiceIndex < 0) return steps.filter((s) => !s.onlyFor);
  const before = steps.slice(0, choiceIndex + 1);
  const after = steps.slice(choiceIndex + 1).filter((s) => !s.onlyFor || s.onlyFor.some((o) => chosen.includes(o)));
  const firstFor = (s: T) => {
    const hits = chosen.map((o, rank) => (s.forOption?.includes(o) || s.onlyFor?.includes(o) ? rank : -1)).filter((r) => r >= 0);
    return hits.length ? Math.min(...hits) : Infinity;
  };
  const ordered = after
    .map((s, i) => ({ s, i, rank: firstFor(s) }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map(({ s, rank }) => (rank !== Infinity && tags?.[chosen[rank]] ? { ...s, tag: tags[chosen[rank]] } : s));
  return [...before, ...ordered];
}

