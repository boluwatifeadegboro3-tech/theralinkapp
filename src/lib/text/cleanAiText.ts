/**
 * Strips HTML tags, code fences and stray markdown emphasis from AI-authored
 * copy so nothing like `<i>…</i>` or `**bold**` ever reaches the UI.
 * Purely presentational: whitespace is normalised, nothing else is changed.
 */
export function cleanAiText(input: unknown): string {
  if (typeof input !== 'string') return '';
  let out = input;

  // Code fences / inline code
  out = out.replace(/```[a-zA-Z]*\n?/g, '').replace(/`/g, '');

  // HTML tags and common entities
  out = out.replace(/<\/?[a-zA-Z][^>]*>/g, '');
  out = out
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '')
    .replace(/&gt;/g, '');

  // Markdown emphasis / headings / list bullets at line starts
  out = out.replace(/\*\*|__/g, '');
  out = out.replace(/(^|\s)[*_]([^*_\n]+)[*_](?=\s|$|[.,!?])/g, '$1$2');
  out = out.replace(/^\s{0,3}#{1,6}\s+/gm, '');
  out = out.replace(/^\s*[-*+]\s+/gm, '');

  // Whitespace tidy
  out = out.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n');

  return out.trim();
}

/** Convenience for optional/nullable values. */
export function cleanAiTextOrNull(input: unknown): string | null {
  const v = cleanAiText(input);
  return v.length ? v : null;
}
