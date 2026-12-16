import { isKnownMomentSlug } from './momentImages';

const MOMENT_CHIP_MARKER_RE = /::moment:([a-z0-9-]+)\s*$/i;

/**
 * A chip Thera writes as "<Moment title>::moment:<slug>" links to a Moment
 * that helped before. Unknown slugs come back as plain text, never a link.
 */
export function parseMomentChip(chip: string): { label: string; route: string | null } {
  const match = chip.match(MOMENT_CHIP_MARKER_RE);
  if (!match) return { label: chip, route: null };
  const label = chip.slice(0, match.index).trim();
  const slug = match[1].toLowerCase();
  return { label, route: isKnownMomentSlug(slug) ? `/moments/${slug}` : null };
}
