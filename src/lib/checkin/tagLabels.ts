// Friendly labels for feeling_tags stored as snake_case ids.
// Used in every therapist-facing surface so tag pills read like
// human intent, not internal keys.
const KNOWN: Record<string, { label: string; emoji?: string }> = {
  calm_my_body: { label: 'Reducing physical symptoms of stress', emoji: '🌿' },
  calm_body: { label: 'Calming my body', emoji: '🌿' },
  make_sense: { label: 'Making sense of my thoughts', emoji: '🧠' },
  be_heard: { label: 'Wanting to be heard', emoji: '💬' },
  overwhelmed: { label: 'Feeling overwhelmed', emoji: '😰' },
  relationships: { label: 'Relationship stress', emoji: '❤️' },
  self_worth: { label: 'Self-worth', emoji: '🌱' },
  work: { label: 'Work stress', emoji: '💼' },
  sleep: { label: 'Sleep struggles', emoji: '😴' },
  anxious: { label: 'Anxiety', emoji: '🌀' },
  anger: { label: 'Anger', emoji: '🔥' },
  grief: { label: 'Grief & loss', emoji: '🕊️' },
  hopeful: { label: 'Hopeful', emoji: '✨' },
  grateful: { label: 'Grateful', emoji: '🙏' },
  lonely: { label: 'Lonely', emoji: '🌙' },
  numb: { label: 'Numb / disconnected', emoji: '🌫️' },
  evening_ritual: { label: 'Evening ritual', emoji: '🌆' },
};

export function formatFeelingTag(tag: string): string {
  if (!tag) return '';
  const known = KNOWN[tag];
  if (known) return known.label;
  // Generic fallback: snake_case → "Snake case"
  const spaced = tag.replace(/_/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function formatFeelingTagWithEmoji(tag: string): string {
  if (!tag) return '';
  const known = KNOWN[tag];
  if (known) return `${known.emoji ? known.emoji + ' ' : ''}${known.label}`;
  const spaced = tag.replace(/_/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * Internal/system tags that should never be shown to a person as a chip.
 * They exist to route logic (streaks, moment sources), not to be read.
 */
const SYSTEM_TAGS = new Set(['evening_ritual', 'quick_checkin', 'guided', 'dump']);

export function isSystemTag(tag: string): boolean {
  if (!tag) return true;
  return SYSTEM_TAGS.has(tag) || tag.startsWith('moment_') || tag.startsWith('tool_') || tag.startsWith('source_');
}

/** Human-readable tags only, with system slugs stripped out. */
export function visibleTags(tags?: string[] | null): string[] {
  return (tags ?? []).filter((t) => !isSystemTag(t)).map(formatFeelingTag);
}
