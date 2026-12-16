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
 * The steps after a choice, in the order that helps most. Steps that serve
 * options (forOption/onlyFor) are reordered among their own places: those
 * serving the chosen (or written-in) options first, in the order those were
 * chosen. Steps for everyone keep the place they were written in, so shared
 * steps such as grounding or a closing plan stay where they belong.
 * Steps marked onlyFor are dropped unless their option is chosen.
 */
export function orderStepsForChoice<T extends ChoiceAwareStep>(steps: T[], choiceIndex: number, chosen: number[], tags?: string[]): (T & { tag?: string })[] {
  if (choiceIndex < 0) return steps.filter((s) => !s.onlyFor);
  const before = steps.slice(0, choiceIndex + 1);
  const after = steps.slice(choiceIndex + 1).filter((s) => !s.onlyFor || s.onlyFor.some((o) => chosen.includes(o)));
  const firstFor = (s: T) => {
    const hits = chosen.map((o, rank) => (s.forOption?.includes(o) || s.onlyFor?.includes(o) ? rank : -1)).filter((r) => r >= 0);
    return hits.length ? Math.min(...hits) : Infinity;
  };
  const tailored = (s: T) => !!(s.forOption || s.onlyFor);
  const queue = after
    .map((s, i) => ({ s, i, rank: firstFor(s) }))
    .filter(({ s }) => tailored(s))
    .sort((a, b) => a.rank - b.rank || a.i - b.i);
  const label = ({ s, rank }: { s: T; rank: number }) => (rank !== Infinity && tags?.[chosen[rank]] ? { ...s, tag: tags[chosen[rank]] } : s);
  const ordered = after.map((s) => (tailored(s) ? label(queue.shift()!) : s));
  return [...before, ...ordered];
}
