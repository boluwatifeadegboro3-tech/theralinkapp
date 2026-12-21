import { supabase } from '@/integrations/supabase/client';

/** Longest "To bring up" note we keep; matches the manual input's limit. */
export const SESSION_TOPIC_MAX = 200;

/** Where a "To bring up" note came from, so the therapist sees its context. */
export type SessionTopicSource = 'manual' | 'worry_tree' | 'check_in' | 'moment' | 'thera';

/** Event fired after a note is added anywhere, so open cards refresh at once. */
export const SESSION_TOPICS_CHANGED = 'theralink:session-topics-changed';

/** Longest detailed note (a title plus "Label: value" lines); matches the database limit. */
export const SESSION_TOPIC_DETAIL_MAX = 1200;

/** Collapses whitespace and caps the note so every entry point stores the same shape. */
export function buildSessionTopicText(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, SESSION_TOPIC_MAX);
}

export interface SessionTopicLine { label?: string; value: string }
export interface SessionTopicDetail { title: string; lines: SessionTopicLine[] }

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/**
 * A detailed note: what it was on the first line, then one "Label: value"
 * line for each thing the person did or wrote. Empty lines are dropped, and
 * a note with no details stays a plain one-line topic.
 */
export function buildSessionTopicDetail(detail: SessionTopicDetail): string {
  const title = oneLine(detail.title).slice(0, 120);
  const lines = detail.lines
    .map((line) => ({ label: line.label ? oneLine(line.label).replace(/:+$/, '').slice(0, 60) : '', value: oneLine(line.value).slice(0, 400) }))
    .filter((line) => line.value)
    .map((line) => (line.label ? `${line.label}: ${line.value}` : line.value));
  if (!title) return lines.join('\n').slice(0, SESSION_TOPIC_DETAIL_MAX);
  return [title, ...lines].join('\n').slice(0, SESSION_TOPIC_DETAIL_MAX).trim();
}

/** Reads a saved note back into its title and detail lines, whatever shape it was saved in. */
export function parseSessionTopic(text: string): SessionTopicDetail {
  const [first = '', ...rest] = text.split('\n').map((line) => line.trim()).filter(Boolean);
  return {
    title: first,
    lines: rest.map((line) => {
      const at = line.indexOf(': ');
      return at > 0 && at <= 60 ? { label: line.slice(0, at), value: line.slice(at + 2) } : { value: line };
    }),
  };
}

/** One-line notes keep the short limit; detailed notes keep their lines. */
function cleanTopicBody(text: string): string {
  const lines = text.split('\n').map(oneLine).filter(Boolean);
  if (lines.length <= 1) return buildSessionTopicText(text);
  return lines.join('\n').slice(0, SESSION_TOPIC_DETAIL_MAX).trim();
}

/** A check-in only offers "bring to session" when it was a hard one. */
export const LOW_MOOD_TOPIC_THRESHOLD = 4;
export function isLowMoodForTopic(mood: number | null | undefined): boolean {
  return typeof mood === 'number' && mood <= LOW_MOOD_TOPIC_THRESHOLD;
}

/**
 * Saves one "To bring up" note, shared with the client's connected therapist.
 * Returns false when nothing usable was given or the save failed.
 */
export async function addSessionTopic(userId: string, text: string, source: SessionTopicSource): Promise<boolean> {
  const clean = cleanTopicBody(text);
  if (!userId || !clean) return false;
  const { data: connection, error: connectionError } = await supabase.from('therapist_clients').select('id').eq('client_user_id', userId).eq('status', 'active').order('connected_at', { ascending: true }).limit(1).maybeSingle();
  if (connectionError || !connection) return false;
  const { error } = await supabase.from('session_agenda_items').insert({
    therapist_client_id: connection.id, author_user_id: userId, text: clean, source,
  });
  if (error) return false;
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(SESSION_TOPICS_CHANGED));
  return true;
}
