/**
 * "Something for between sessions?": after a therapist saves a session note,
 * up to three Moments or exercises that match what they wrote, each with the
 * words from the note it matched. Runs on the device with the same matching
 * as smart search, so nothing in the note is sent anywhere to pick these.
 */
import { expandQuery, keywordSearch, type SearchItem } from '@/lib/smartSearch';
import type { ShareWithClientInput } from '@/lib/shareWithClient';

export interface PracticeSuggestion { item: SearchItem; matched: string }

/** The shortest phrase of the note that led to this suggestion. */
function matchedPhrase(note: string, item: SearchItem): string {
  const sentences = note.split(/(?<=[.!?\n])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const itemWords = expandQuery(`${item.title} ${item.about}`);
  let best = '';
  let bestScore = 0;
  for (const s of sentences) {
    const terms = expandQuery(s);
    const score = terms.filter((t) => itemWords.includes(t)).length;
    if (score > bestScore) { best = s; bestScore = score; }
  }
  const text = best || sentences[0] || '';
  return text.length > 70 ? `${text.slice(0, 67).trimEnd()}…` : text;
}

export function suggestPractices(note: string, catalog: SearchItem[], limit = 3): PracticeSuggestion[] {
  if (!note.trim()) return [];
  const pool = catalog.filter((i) => i.kind === 'moment' || i.kind === 'exercise');
  return keywordSearch(note, pool, limit).map((item) => ({ item, matched: matchedPhrase(note, item) }));
}

/** What gets sent: the same shapes the assignment dialog and assignmentRoutes use. */
export function suggestionAssignment(s: PracticeSuggestion, clientId: string, instructions: string, dueDate: string): ShareWithClientInput {
  const { item } = s;
  if (item.kind === 'moment') {
    return { clientIds: [clientId], type: 'moment', itemId: '', title: item.title, instructions, dueDate, target: item.to.replace(/^\/moments\//, '') };
  }
  return { clientIds: [clientId], type: 'skill', suggestionType: 'skill', itemId: item.key.slice(2), title: item.title, instructions, dueDate, target: item.to };
}
