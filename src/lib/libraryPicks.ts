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
import { scanForCrisisLanguage } from '@/lib/riskDetection';

export interface LibraryPick { guide: LibraryGuide; reason: string; momentPath?: string }

/** Everyday topics found in someone's own recent writing: [pattern, search words, label used in the reason]. */
const WRITING_TOPICS: [RegExp, string, string][] = [
  [/\b(can'?t sleep|cannot sleep|insomnia|lying awake|lay awake|awake at|sleepless|no sleep)\b/i, 'sleep', 'sleep'],
  [/\b(boss|manager|job|work|deadline|colleague|meeting)\b/i, 'work pressure', 'work'],
  [/\b(exam|exams|revision|deadline at uni|essay)\b/i, 'exam nerves', 'exams'],
  [/\b(argument|argued|row|fight|fell out)\b/i, 'argument relationship', 'an argument'],
  [/\b(lonely|alone|no one to talk|isolated)\b/i, 'lonely', 'feeling lonely'],
  [/\b(panic|panicking|anxious|anxiety|worried|worry)\b/i, 'anxious worry', 'worry'],
  [/\b(overthink|overthinking|can'?t stop thinking|replaying)\b/i, 'overthinking', 'overthinking'],
  [/\b(grief|grieving|died|passed away|funeral)\b/i, 'grief loss', 'loss'],
  [/\b(breakup|broke up|dumped|ex\b|divorce)\b/i, 'breakup heartbreak', 'a breakup'],
  [/\b(money|debt|bills|rent)\b/i, 'money stress', 'money'],
  [/\b(overwhelmed|too much|drowning|swamped)\b/i, 'overwhelmed', 'feeling overwhelmed'],
  [/\b(not good enough|failure|useless|hate myself)\b/i, 'too hard on yourself', 'being hard on yourself'],
];

/** Topics in their own words from the last week, most mentioned first. Crisis writing is never used. */
export function writingTopics(texts: string[]): { query: string; label: string }[] {
  const safe = texts.filter((t) => !scanForCrisisLanguage(t).flagged);
  const counts = WRITING_TOPICS.map(([re, query, label]) => ({ query, label, n: safe.filter((t) => re.test(t)).length }));
  return counts.filter((c) => c.n > 0).sort((a, b) => b.n - a.n).slice(0, 2).map(({ query, label }) => ({ query, label }));
}

const NEVER_USED = new Set(['hurt_myself_when_too_much', 'thoughts_that_scare_me']);
const MAX = 4;

export function pickLibraryReads(input: {
  /** Sign-up answers as [id, readable label]. */
  chosen: [string, string][];
  /** Moment id → times opened on this device. */
  momentCounts: Record<string, number>;
  /** Their own writing from the last week (check-ins, journals, Moments). */
  recentWriting?: string[];
  reasons: { chose: (label: string) => string; choseGeneric: string; moments: string; wrote?: (label: string) => string };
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

  // What they wrote this week says most about right now.
  if (input.reasons.wrote) {
    for (const topic of writingTopics(input.recentWriting ?? [])) add(topic.query, input.reasons.wrote(topic.label));
  }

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
