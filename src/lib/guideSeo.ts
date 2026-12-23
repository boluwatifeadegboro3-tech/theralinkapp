/**
 * What every Library read shows around its text: when it was last reviewed
 * and which reads are related. Shared by the in-app reader and the pages
 * baked for search engines, so both always match. Node-safe.
 */
import type { LibraryGuide } from '../config/libraryGuides';

/** When the Library was last reviewed as a whole. Bump when reads are revised. */
export const LIBRARY_LAST_REVIEWED = '2026-12-17';

export function guideUpdated(g: Pick<LibraryGuide, 'updated'>): string {
  return g.updated ?? LIBRARY_LAST_REVIEWED;
}

/** "17 December 2026", the same on every device and in the baked page. */
export function formatGuideDate(iso: string): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[(m || 1) - 1]} ${y}`;
}

/** The parts of a read used to find others like it. */
type Relatable = Pick<LibraryGuide, 'id' | 'title' | 'summary' | 'category' | 'alsoIn'>;

const areasOf = (g: Relatable) => [g.category, ...(g.alsoIn ?? []).map((a) => a.category)];

const words = (g: Relatable) => new Set(
  `${g.title} ${g.summary}`.toLowerCase().match(/[a-z]{4,}/g) ?? [],
);

/**
 * Up to `count` other reads: those sharing an area of life first, ranked by
 * how many title and summary words they share, so the links stay on topic.
 */
export function relatedGuides<T extends Relatable>(g: Relatable, all: T[], count = 4): T[] {
  const mine = new Set(areasOf(g));
  const myWords = words(g);
  const score = (o: Relatable) => {
    const shared = areasOf(o).filter((a) => mine.has(a)).length;
    let overlap = 0;
    for (const w of words(o)) if (myWords.has(w)) overlap += 1;
    return shared * 10 + overlap;
  };
  const seen = new Set<string>([g.id]);
  return all
    .filter((o) => { if (seen.has(o.id)) return false; seen.add(o.id); return true; })
    .map((o, i) => ({ o, s: score(o), i }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, count)
    .map((x) => x.o);
}
