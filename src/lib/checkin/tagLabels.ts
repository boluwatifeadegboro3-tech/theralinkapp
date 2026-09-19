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
  // Body-scan zones (src/pages/check-in-flow/constants.ts) — without these,
  // the generic snake_case fallback below mangles e.g. throat_chest into
  // "Throat chest" instead of the zone's real label, "Throat / chest".
  head: { label: 'Head' },
  throat_chest: { label: 'Throat / chest' },
  stomach: { label: 'Stomach' },
  shoulders: { label: 'Shoulders / upper back' },
  hands: { label: 'Hands' },
  legs: { label: 'Legs / feet' },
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

// Mirrors CheckInFlow.tsx's HELP_OPTION_TO_NEED_SLUG — kept as a separate,
// display-only mapping here since this file (not CheckInFlow's internal
// step state) is where every other read-only surface gets its labels.
const NEED_SLUG_LABELS: Record<string, string> = {
  calm_down: 'Something to calm down',
  think_it_through: 'Help thinking it through',
  small_step: 'A small step to take',
  talk_to_someone: 'To feel less alone',
  rest: 'Rest, nothing demanding',
  not_sure: "Didn't know yet",
};

export function needSlugLabel(slug: string): string {
  return NEED_SLUG_LABELS[slug] ?? formatFeelingTag(slug);
}

const FUNCTIONING_AREA_LABELS: Record<string, string> = {
  work: 'Work or study',
  household: 'Everyday tasks',
  self_care: 'Looking after yourself',
  relationships: 'Relationships',
  social_activity: 'Being around people',
  hobbies: 'Things you enjoy',
};

export function functioningAreaLabel(id: string): string {
  return FUNCTIONING_AREA_LABELS[id] ?? formatFeelingTag(id);
}

const FUNCTIONING_SCALE_LABELS = ['Not at all', 'A little', 'Somewhat', 'A lot', 'Severely'];

export function functioningScoreLabel(score: number): string {
  return FUNCTIONING_SCALE_LABELS[score - 1] ?? String(score);
}

const COPING_ACTION_LABELS: Record<string, string> = {
  'Pushed through it': 'Pushed through it',
  'Took a step back': 'Took a step back',
  'Talked to someone': 'Talked to someone',
  'Moved my body / went outside': 'Moved my body or went outside',
  'Tried to relax or rest': 'Tried to relax or rest',
  'Avoided it for now': 'Avoided it for now',
  'Used alcohol or something else to cope': 'Used alcohol or something else to cope',
  'Not sure yet': 'Not sure yet',
};

export function copingActionLabel(action: string): string {
  return COPING_ACTION_LABELS[action] ?? action;
}
