/**
 * Splits a saved session note into short labelled sections so past notes read
 * like the session brief instead of one block of text.
 *
 * - SOAP notes saved by the editor ("S (Subjective):" … "P (Plan):") become
 *   four sections with plain headings.
 * - Free-text notes keep their own headings when a line looks like one
 *   ("Presenting concerns:", "## Plan", "**Risk**"); otherwise they become
 *   paragraphs. Lines starting with "-", "*" or "•" become a list.
 */
export interface NoteSection {
  /** SOAP letter when the section came from a SOAP note. */
  soapKey?: 'S' | 'O' | 'A' | 'P';
  heading?: string;
  blocks: { kind: 'p' | 'list'; lines: string[] }[];
}

const SOAP_RE = /^([SOAP])\s*\((Subjective|Objective|Assessment|Plan)\):\s*$/i;
const HEADING_RE = /^(?:#{1,4}\s+(.+)|\*\*(.+?)\*\*:?|([A-Z][^.!?:]{1,48}):)$/;
const BULLET_RE = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;

function pushLine(section: NoteSection, line: string) {
  const bullet = BULLET_RE.exec(line);
  const last = section.blocks[section.blocks.length - 1];
  if (bullet) {
    if (last?.kind === 'list') last.lines.push(bullet[1].trim());
    else section.blocks.push({ kind: 'list', lines: [bullet[1].trim()] });
  } else if (last?.kind === 'p') {
    last.lines.push(line.trim());
  } else {
    section.blocks.push({ kind: 'p', lines: [line.trim()] });
  }
}

export function parseNoteSections(text: string | null | undefined): NoteSection[] {
  const src = (text ?? '').replace(/\r\n/g, '\n').trim();
  if (!src) return [];
  const sections: NoteSection[] = [];
  let current: NoteSection = { blocks: [] };
  let blankBefore = false;
  for (const raw of src.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) { blankBefore = true; continue; }
    const soap = SOAP_RE.exec(line.trim());
    const heading = !soap ? HEADING_RE.exec(line.trim()) : null;
    if (soap || heading) {
      if (current.heading || current.blocks.length) sections.push(current);
      current = soap
        ? { soapKey: soap[1].toUpperCase() as NoteSection['soapKey'], blocks: [] }
        : { heading: (heading![1] ?? heading![2] ?? heading![3]).trim(), blocks: [] };
      blankBefore = false;
      continue;
    }
    if (blankBefore && current.blocks[current.blocks.length - 1]?.kind === 'p') current.blocks.push({ kind: 'p', lines: [] });
    blankBefore = false;
    const last = current.blocks[current.blocks.length - 1];
    if (last && last.kind === 'p' && last.lines.length === 0) {
      if (BULLET_RE.test(line)) { current.blocks.pop(); pushLine(current, line); } else last.lines.push(line.trim());
    } else {
      pushLine(current, line);
    }
  }
  if (current.heading || current.blocks.length) sections.push(current);
  return sections;
}

/** A note's words by SOAP box. Words that belong to no box go to the first, so nothing is lost. */
export function splitSoap(text: string): Record<'S' | 'O' | 'A' | 'P', string> {
  const out = { S: '', O: '', A: '', P: '' };
  let at: keyof typeof out = 'S';
  for (const line of text.split('\n')) {
    const soap = SOAP_RE.exec(line.trim());
    if (soap) at = soap[1].toUpperCase() as keyof typeof out;
    else out[at] += `${line}\n`;
  }
  return { S: out.S.trimEnd(), O: out.O.trim(), A: out.A.trim(), P: out.P.trim() };
}
