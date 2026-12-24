import { inEnglish, type Say } from '@/i18n/plain';
/**
 * What a person reads straight after logging how they feel. It only reflects
 * back what they entered (their rating and the topics they picked): no
 * guesses about causes, no advice, no praise for "progress".
 */
const isNoTopic = (t: string) => t.toLowerCase().replace(/[_\s]+/g, ' ') === 'nothing specific';

function listTopics(tags: string[], say: Say): string {
  const topics = tags.map((t) => t.trim()).filter((t) => t && !isNoTopic(t)).slice(0, 3).map((t) => say(t.replace(/_/g, ' ').toLowerCase()));
  return topics.join(', ');
}

export function acknowledgeCheckIn(mood: number | null, tags: string[], say: Say = inEnglish): string {
  if (mood == null) return '';
  const topics = listTopics(tags, say);
  const named = topics ? ` ${say('On your mind: {{topics}}.', { topics })}` : '';
  if (mood <= 2) return say('That sounds like a really hard day. Thank you for saying so.') + named;
  if (mood <= 4) return say('Today has been heavy, and it is okay to say that.') + named;
  if (mood <= 6) return say('An in-between day. Noticing it is enough for now.') + named;
  if (mood <= 8) return say('A good day. Worth noticing what it felt like.') + named;
  return say('A really good day. Glad you logged it.') + named;
}

/** Shown only while a therapist is connected, when new check-ins are shared with them. */
export const SESSION_LINE = 'Your therapist can see this check-in, so it will be there for your next session.';
