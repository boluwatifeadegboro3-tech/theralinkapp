/**
 * "Picked for you" in the Library: a few reads chosen from what someone
 * said at sign-up and the Moments they use most, each with a short reason.
 * Uses the same on-device matching as smart search, so it works offline and
 * never sends anything anywhere. Serious-support sign-up answers are never
 * used to pick reads (those point to human help elsewhere).
 */
import { LIBRARY_GUIDES, type LibraryGuide } from '@/config/libraryGuides';
import { MOMENT_GROUPS } from '@/pages/MomentsAll';
import { buildCatalog, keywordSearch } from '@/lib/smartSearch';

export interface LibraryPick { guide: LibraryGuide; reason: string; momentPath?: string }

const NEVER_USED = new Set(['hurt_myself_when_too_much', 'thoughts_that_scare_me']);
const MAX = 4;

export function pickLibraryReads(input: {
  /** Sign-up answers as [id, readable label]. */
  chosen: [string, string][];
  /** Moment id → times opened on this device. */
  momentCounts: Record<string, number>;
  reasons: { chose: (label: string) => string; choseGeneric: string; moments: string };
}): LibraryPick[] {
  const reads = buildCatalog({}).filter((i) => i.kind === 'read');
  const byId = new Map(LIBRARY_GUIDES.map((g) => [g.id, g]));
  const picks: LibraryPick[] = [];
  const taken = new Set<string>();
  const add = (query: string, reason: string, momentPath?: string) => {
    if (picks.length >= MAX) return;
    const hit = keywordSearch(query, reads, 6).find((r) => !taken.has(r.key));
    const guide = hit ? byId.get(hit.key.slice(2)) : undefined;
    if (!hit || !guide) return;
    taken.add(hit.key);
    picks.push({ guide, reason, momentPath });
  };

  // The Moments someone keeps coming back to say most about right now.
  const moments = MOMENT_GROUPS.flatMap((g) => g.items);
  Object.entries(input.momentCounts)
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .forEach(([id]) => {
      const m = moments.find((x) => x.id === id);
      if (m) add(m.label, input.reasons.moments, m.to);
    });

  for (const [id, label] of input.chosen) {
    if (NEVER_USED.has(id)) continue;
    const short = label.trim();
    const reason = short && short.length <= 22 ? input.reasons.chose(short.toLowerCase()) : input.reasons.choseGeneric;
    add(`${id.replace(/_/g, ' ')} ${short}`, reason);
  }
  return picks;
}
