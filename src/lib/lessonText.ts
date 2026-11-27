export type LessonBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] };

const BULLET = /^\s*(?:[-•*–]|\d+[.)])\s+/;
const ORDERED = /^\s*\d+[.)]\s+/;

/** Splits a long paragraph into groups of at most `perGroup` sentences. */
function chunkSentences(text: string, perGroup = 3, maxChars = 360): string[] {
  if (text.length <= maxChars) return [text];
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const out: string[] = [];
  for (let i = 0; i < sentences.length; i += perGroup) out.push(sentences.slice(i, i + perGroup).join(' '));
  return out;
}

/**
 * Turns stored lesson text into readable blocks: blank-line or single-line
 * breaks become paragraphs, dash/number lines become lists, and long walls
 * of text are split into short groups of sentences.
 */
export function toLessonBlocks(raw: string): LessonBlock[] {
  const text = (raw ?? '').replace(/\\n/g, '\n').replace(/\r/g, '');
  const lines = text.split('\n');
  const blocks: LessonBlock[] = [];
  let para: string[] = [];
  const flush = () => {
    const joined = para.join(' ').replace(/\s+/g, ' ').trim();
    para = [];
    if (joined) chunkSentences(joined).forEach((t) => blocks.push({ kind: 'paragraph', text: t }));
  };
  for (const line of lines) {
    if (!line.trim()) { flush(); continue; }
    if (BULLET.test(line)) {
      flush();
      const ordered = ORDERED.test(line);
      const item = line.replace(BULLET, '').trim();
      const last = blocks[blocks.length - 1];
      if (last && last.kind === 'list' && last.ordered === ordered) last.items.push(item);
      else blocks.push({ kind: 'list', ordered, items: [item] });
      continue;
    }
    // A single line break between sentences reads as a new paragraph.
    flush();
    para.push(line.trim());
  }
  flush();
  return blocks;
}
