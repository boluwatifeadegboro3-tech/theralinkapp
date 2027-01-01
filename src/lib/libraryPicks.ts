/**
 * "Picked for you" in the Library: a few reads for the person's own focus
 * areas, then for what they wrote this week and the Moments they use most.
 * Every pick comes from a list made by hand (src/config/focusReads.ts), so a
 * read is never there because one word happened to match. Nothing is sent.
 */
import { LIBRARY_LIST, type GuideListing } from '@/config/libraryLists';
import { FOCUS_READS, MOMENT_READS } from '@/config/focusReads';
import { focusIdsLike } from '@/lib/focusWords';
import { scanForCrisisLanguage } from '@/lib/riskDetection';

const MAX = 4;
/** Places kept for the focus areas when there is writing from this week too. */
const FOCUS_PLACES = 3;

/** What someone's writing from the last week is most about, as focus areas. Crisis writing is never used. */
export function writingFocus(texts: string[]): string[] {
  const counts = new Map<string, number>();
  for (const text of texts) {
    if (scanForCrisisLanguage(text).flagged) continue;
    for (const id of focusIdsLike(text, 3)) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([id]) => id).slice(0, 2);
}

export function pickLibraryReads({ focusIds, momentCounts, recentWriting = [] }: {
  /** `suggestIds` from useFocusAreas. */
  focusIds: string[];
  /** Moment id → times opened on this device. */
  momentCounts: Record<string, number>;
  /** Their own writing from the last week (check-ins, journals, Moments). */
  recentWriting?: string[];
}): GuideListing[] {
  const byId = new Map(LIBRARY_LIST.map((g) => [g.id, g]));
  const picks: GuideListing[] = [];
  const add = (id: string | undefined, upTo = MAX) => {
    const guide = id ? byId.get(id) : undefined;
    if (guide && picks.length < upTo && !picks.includes(guide)) picks.push(guide);
  };
  const wrote = writingFocus(recentWriting);
  const eachArea = (upTo: number) => {
    for (const place of [0, 1, 2]) for (const id of focusIds) add(FOCUS_READS[id]?.[place], upTo);
  };
  eachArea(wrote.length ? FOCUS_PLACES : MAX);
  for (const id of wrote) add(FOCUS_READS[id]?.[0]);
  eachArea(MAX);
  Object.entries(momentCounts).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).forEach(([id]) => add(MOMENT_READS[id]));
  return picks;
}
