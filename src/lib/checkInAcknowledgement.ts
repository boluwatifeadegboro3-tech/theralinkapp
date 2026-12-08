/**
 * What a person reads straight after logging how they feel. It only reflects
 * back what they entered (their rating and the topics they picked): no
 * guesses about causes, no advice, no praise for "progress".
 */
const isNoTopic = (t: string) => t.toLowerCase().replace(/[_\s]+/g, ' ') === 'nothing specific';

function listTopics(tags: string[]): string {
  const topics = tags.map((t) => t.trim()).filter((t) => t && !isNoTopic(t)).slice(0, 3).map((t) => t.replace(/_/g, ' ').toLowerCase());
  if (topics.length === 0) return '';
  if (topics.length === 1) return topics[0];
  return `${topics.slice(0, -1).join(', ')} and ${topics[topics.length - 1]}`;
}

export function acknowledgeCheckIn(mood: number | null, tags: string[]): string {
  if (mood == null) return '';
  const topics = listTopics(tags);
  const named = topics ? ` You said ${topics} ${topics.includes(' and ') || topics.includes(',') ? 'are' : 'is'} on your mind.` : '';
  if (mood <= 2) return `That sounds like a really hard day. Thank you for saying so.${named}`;
  if (mood <= 4) return `Today has been heavy, and it is okay to say that.${named}`;
  if (mood <= 6) return `An in-between day. Noticing it is enough for now.${named}`;
  if (mood <= 8) return `A good day.${named} Worth noticing what it felt like.`;
  return `A really good day.${named} Glad you logged it.`;
}

/** Shown only while a therapist is connected, when new check-ins are shared with them. */
export const SESSION_LINE = 'Your therapist can see this check-in, so it will be there for your next session.';
