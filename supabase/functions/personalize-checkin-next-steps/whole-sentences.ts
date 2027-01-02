/** Keeps a step to `max` characters without stopping mid-sentence: the last whole sentence that fits, else the last whole word. */
export function wholeSentences(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  // A sentence ends at . ! ? (or their closing quote) followed by a space in the full text.
  let end = -1;
  for (const match of cut.matchAll(/[.!?]["\u201d\u2019')]?(?=\s)/g)) end = match.index! + match[0].length;
  if (end >= max / 3) return cut.slice(0, end);
  const word = cut.lastIndexOf(" ");
  return `${(word > 0 ? cut.slice(0, word) : cut).replace(/[,;:\s]+$/, "")}\u2026`;
}
