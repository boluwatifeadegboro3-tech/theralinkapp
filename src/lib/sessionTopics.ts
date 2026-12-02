import { supabase } from '@/integrations/supabase/client';

/** Longest "To bring up" note we keep; matches the manual input's limit. */
export const SESSION_TOPIC_MAX = 200;

/** Where a "To bring up" note came from, so the therapist sees its context. */
export type SessionTopicSource = 'manual' | 'worry_tree' | 'check_in' | 'moment' | 'thera';

/** Event fired after a note is added anywhere, so open cards refresh at once. */
export const SESSION_TOPICS_CHANGED = 'theralink:session-topics-changed';

/** Collapses whitespace and caps the note so every entry point stores the same shape. */
export function buildSessionTopicText(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, SESSION_TOPIC_MAX);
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
  const clean = buildSessionTopicText(text);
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
