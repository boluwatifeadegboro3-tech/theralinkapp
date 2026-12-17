/**
 * Reads the pre-session brief written by generate-session-prep (see
 * supabase/functions/generate-session-prep/brief.ts for the exact shape) into
 * the sections the brief screen shows. Returns null for briefs written in an
 * older shape, which then show as plain sections.
 */
export interface SessionBrief {
  safety: string[];
  quotes: { text: string; source: string }[];
  goingOn: { tag: string; text: string }[];
  bring: { from: 'them' | 'you'; text: string }[];
  focus: string;
  questions: string[];
  earlier: string[];
  plan: string[];
  basedOn: string;
}

export const SESSION_BRIEF_HEADINGS = [
  'Safety',
  'In their words',
  'What has been going on',
  'They want to talk about',
  'Start with',
  'From your earlier notes',
  'Plan and goals',
] as const;

const EMPTY_LINES = [
  /^no open safety flags/i,
  /^nothing written since/i,
  /^no topics added/i,
  /^no earlier session notes/i,
  /^no treatment plan saved/i,
];

const unquote = (s: string) => s.trim().replace(/^["“'‘]+|["”'’]+$/g, '').trim();

export function parseSessionBrief(raw: string | null | undefined): SessionBrief | null {
  if (!raw) return null;
  const text = raw.replace(/\*\*/g, '').replace(/^[ \t]*[*•][ \t]+/gm, '- ');
  const sections = new Map<number, string[]>();
  let current = -1;
  let basedOn = '';
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const heading = line.match(/^#{0,3}\s*(\d)[.)]\s*(.+?):?$/);
    if (heading) {
      const idx = SESSION_BRIEF_HEADINGS.findIndex((h) => h.toLowerCase() === heading[2].trim().toLowerCase());
      if (idx >= 0) { current = idx; sections.set(idx, []); continue; }
    }
    if (/^based on:/i.test(line)) { basedOn = line.replace(/^based on:\s*/i, ''); current = -1; continue; }
    if (current >= 0) sections.get(current)!.push(line);
  }
  // Older briefs used other headings; they do not have these sections.
  if (!sections.has(1) || !sections.has(2) || !sections.has(4)) return null;

  const bullets = (i: number) => (sections.get(i) ?? [])
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).trim())
    .filter((l) => l && !EMPTY_LINES.some((re) => re.test(l)));

  const quotes = bullets(1).map((l) => {
    const [q, src] = l.split(/\s+\|\s+/);
    return { text: unquote(q ?? ''), source: (src ?? '').trim() };
  }).filter((q) => q.text);

  const goingOn = (sections.get(2) ?? []).filter((l) => l.startsWith('- ')).map((l) => {
    const m = l.slice(2).match(/^\[([^\]]{1,24})\]\s*(.+)$/);
    return m ? { tag: m[1].trim(), text: m[2].trim() } : { tag: '', text: l.slice(2).trim() };
  }).filter((g) => g.text && g.tag.toLowerCase() !== 'quiet');

  const bring = bullets(3).map((l) => {
    const m = l.match(/^from (them|you):\s*(.+)$/i);
    return m ? { from: m[1].toLowerCase() as 'them' | 'you', text: unquote(m[2]) } : { from: 'them' as const, text: unquote(l) };
  });

  const start = sections.get(4) ?? [];
  const focus = (start.find((l) => /^focus:/i.test(l)) ?? '').replace(/^focus:\s*/i, '').trim();
  const questions = start.filter((l) => /^-\s*ask:/i.test(l)).map((l) => unquote(l.replace(/^-\s*ask:\s*/i, ''))).filter(Boolean).slice(0, 2);

  return {
    safety: bullets(0),
    quotes: quotes.slice(0, 2),
    goingOn: goingOn.slice(0, 4),
    bring,
    focus,
    questions,
    earlier: bullets(5),
    plan: bullets(6),
    basedOn,
  };
}
