// Friendly labels for feeling_tags stored as snake_case ids.
// Used in every therapist-facing surface so tag pills read like
// human intent, not internal keys. Labels themselves live under
// common:feelingTags.tags in every locale — this map only tracks which
// ids are known and their (non-translatable) emoji.
import type { TFunction } from 'i18next';

const KNOWN: Record<string, { emoji?: string }> = {
  calm_my_body: { emoji: '🌿' },
  calm_body: { emoji: '🌿' },
  make_sense: { emoji: '🧠' },
  be_heard: { emoji: '💬' },
  overwhelmed: { emoji: '😰' },
  relationships: { emoji: '❤️' },
  self_worth: { emoji: '🌱' },
  work: { emoji: '💼' },
  sleep: { emoji: '😴' },
  anxious: { emoji: '🌀' },
  anger: { emoji: '🔥' },
  grief: { emoji: '🕊️' },
  hopeful: { emoji: '✨' },
  grateful: { emoji: '🙏' },
  lonely: { emoji: '🌙' },
  numb: { emoji: '🌫️' },
  evening_ritual: { emoji: '🌆' },
  // Body-scan zones (src/pages/check-in-flow/constants.ts) — without these,
  // the generic snake_case fallback below mangles e.g. throat_chest into
  // "Throat chest" instead of the zone's real label, "Throat / chest".
  head: {},
  throat_chest: {},
  stomach: {},
  shoulders: {},
  hands: {},
  legs: {},
};

function fallbackLabel(tag: string): string {
  // Generic fallback for an unrecognised tag: snake_case → "Snake case".
  const spaced = tag.replace(/_/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function formatFeelingTag(t: TFunction, tag: string): string {
  if (!tag) return '';
  if (!KNOWN[tag]) return fallbackLabel(tag);
  return t(`common:feelingTags.tags.${tag}`);
}

export function formatFeelingTagWithEmoji(t: TFunction, tag: string): string {
  if (!tag) return '';
  const known = KNOWN[tag];
  if (!known) return fallbackLabel(tag);
  const label = t(`common:feelingTags.tags.${tag}`);
  return `${known.emoji ? known.emoji + ' ' : ''}${label}`;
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
export function visibleTags(t: TFunction, tags?: string[] | null): string[] {
  return (tags ?? []).filter((tag) => !isSystemTag(tag)).map((tag) => formatFeelingTag(t, tag));
}

/**
 * The 6 body-scan zones (src/pages/check-in-flow/constants.ts) read very
 * differently from feeling/topic tags — "Throat / chest" isn't a feeling,
 * it's where something was noticed physically — so surfaces that show both
 * should group them separately rather than mixing them into one pile.
 */
const BODY_ZONE_TAGS = new Set(['head', 'throat_chest', 'stomach', 'shoulders', 'hands', 'legs']);

export function isBodyZoneTag(tag: string): boolean {
  return BODY_ZONE_TAGS.has(tag);
}

/** Visible tags split into feelings/topics vs. body-scan zones, each translated. */
export function splitVisibleTags(t: TFunction, tags?: string[] | null): { feelings: string[]; bodyZones: string[] } {
  const visible = (tags ?? []).filter((tag) => !isSystemTag(tag));
  const feelings = visible.filter((tag) => !isBodyZoneTag(tag)).map((tag) => formatFeelingTag(t, tag));
  const bodyZones = visible.filter((tag) => isBodyZoneTag(tag)).map((tag) => formatFeelingTag(t, tag));
  return { feelings, bodyZones };
}

