// Friendly labels for feeling_tags stored as snake_case ids
const KNOWN: Record<string, string> = {
  calm_body: 'Calm body',
  make_sense: 'Make sense of it',
  be_heard: 'Feel heard',
};

export function formatFeelingTag(tag: string): string {
  if (!tag) return '';
  if (KNOWN[tag]) return KNOWN[tag];
  // Generic fallback: snake_case → "Snake case"
  const spaced = tag.replace(/_/g, ' ').trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}
