/**
 * Reads the pre-session brief written by generate-session-prep (see
 * supabase/functions/generate-session-prep/brief.ts for the exact shape) into
 * the sections the brief screen shows. Returns null for briefs written in an
 * older shape, which then show as plain sections.
 */
export interface BriefDay {
  day: string;
  text: string;
  felt: string[];
  /** Nothing was shared on this day, or run of days. */
  quiet: boolean;
}

/** A line that says where it came from. */
export interface SourcedLine { tag: string; text: string; source?: string }

export interface SessionBrief {
  safety: string[];
  /** How the time since the last session went, told in a few sentences. */
  week: string;
  /** The same time, day by day. Empty for briefs saved before days were added. */
  days: BriefDay[];
  quotes: { text: string; source: string }[];
  goingOn: { tag: string; text: string }[];
  /** What set things off, what keeps repeating, what helps, and what has moved. Empty for older briefs. */
  triggers: { tag: string; text: string }[];
  patterns: { tag: string; text: string }[];
  helping: SourcedLine[];
  progress: SourcedLine[];
  /** Things they may forget or find hard to say. */
  mayNotSay: { tag: string; text: string }[];
  bring: { from: 'them' | 'you'; text: string }[];
  focus: string;
  /** Topics to take in order. */
  discuss: string[];
  questions: string[];
  earlier: string[];
  plan: string[];
  basedOn: string;
  recordOnly?: boolean;
}

export const SESSION_BRIEF_HEADINGS = [
  'Safety',
  'Their week',
  'Triggers',
  'Patterns',
  'What they are going through',
  'In their words',
  'What is helping',
  'Progress since last session',
  'They may not bring up',
  'They want to talk about',
  'Focus for this session',
  'From your earlier notes',
  'Plan and goals',
] as const;

type Key = 'safety' | 'week' | 'triggers' | 'patterns' | 'helping' | 'progress' | 'words' | 'going' | 'mayNot' | 'bring' | 'focus' | 'earlier' | 'plan';

/** Current headings and the ones briefs used before, so saved briefs still read. */
const HEADING_KEYS: Record<string, Key> = {
  'safety': 'safety',
  'their week': 'week',
  'triggers': 'triggers',
  'patterns': 'patterns',
  'what is helping': 'helping',
  'progress since last session': 'progress',
  'in their words': 'words',
  'what they are going through': 'going',
  'what has been going on': 'going',
  'they may not bring up': 'mayNot',
  'they want to talk about': 'bring',
  'focus for this session': 'focus',
  'start with': 'focus',
  'from your earlier notes': 'earlier',
  'plan and goals': 'plan',
};

const EMPTY_LINES = [
  /^no open safety flags/i,
  /^nothing written since/i,
  /^nothing recorded since/i,
  /^nothing stands out/i,
  /^no topics added/i,
  /^no triggers described/i,
  /^no repeated pattern/i,
  /^nothing recorded yet/i,
  /^nothing recorded last time/i,
  /^no earlier session notes/i,
  /^no treatment plan saved/i,
];

const unquote = (s: string) => s.trim().replace(/^["“'‘]+|["”'’]+$/g, '').trim();

const tagged = (lines: string[]) => lines.filter((l) => l.startsWith('- ')).map((l) => {
  const m = l.slice(2).match(/^\[([^\]]{1,24})\]\s*(.+)$/);
  return m ? { tag: m[1].trim(), text: m[2].trim() } : { tag: '', text: l.slice(2).trim() };
}).filter((g) => g.text && g.tag.toLowerCase() !== 'quiet' && !EMPTY_LINES.some((re) => re.test(g.text)));

const sourced = (lines: string[]): SourcedLine[] => tagged(lines).slice(0, 5).map(({ tag, text }) => {
  const [body, source] = text.split(/\s+\|\s+/);
  return source ? { tag, text: body, source } : { tag, text: body };
});

const DAY_LINE = /^-\s*([^|]{3,40}?)\s*\|\s*(.+)$/;

function parseDay(line: string): BriefDay | null {
  const m = line.match(DAY_LINE);
  if (!m) return null;
  const [text, ...facts] = m[2].split(/\s+\|\s+/);
  const fact = (name: string) => (facts.find((f) => f.toLowerCase().startsWith(`${name}:`)) ?? '').slice(name.length + 1).split(',').map((x) => x.trim()).filter(Boolean);
  return { day: m[1].trim(), text: text.trim(), felt: fact('felt'), quiet: /^nothing shared\.?$/i.test(text.trim()) };
}

export function parseSessionBrief(raw: string | null | undefined): SessionBrief | null {
  if (!raw) return null;
  const text = raw.replace(/\*\*/g, '').replace(/^[ \t]*[*•][ \t]+/gm, '- ');
  const sections = new Map<Key, string[]>();
  let current: Key | null = null;
  let basedOn = '';
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const heading = line.match(/^#{0,3}\s*(\d{1,2})[.)]\s*(.+?):?$/);
    const key = heading ? HEADING_KEYS[heading[2].trim().toLowerCase()] : undefined;
    if (key) { current = key; sections.set(key, []); continue; }
    if (/^based on:/i.test(line)) { basedOn = line.replace(/^based on:\s*/i, ''); current = null; continue; }
    if (/^source:/i.test(line)) { current = null; continue; }
    if (current) sections.get(current)!.push(line);
  }
  // Much older briefs used other headings; they do not have these sections.
  if (!sections.has('words') || !sections.has('going') || !sections.has('focus')) return null;

  const bullets = (k: Key) => (sections.get(k) ?? [])
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).trim())
    .filter((l) => l && !EMPTY_LINES.some((re) => re.test(l)));

  const quotes = bullets('words').map((l) => {
    const [q, src] = l.split(/\s+\|\s+/);
    return { text: unquote(q ?? ''), source: (src ?? '').trim() };
  }).filter((q) => q.text);

  const bring = bullets('bring').map((l) => {
    const m = l.match(/^from (them|you):\s*(.+)$/i);
    return m ? { from: m[1].toLowerCase() as 'them' | 'you', text: unquote(m[2]) } : { from: 'them' as const, text: unquote(l) };
  });

  const weekLines = sections.get('week') ?? [];
  const days = weekLines.map(parseDay).filter((d): d is BriefDay => !!d);
  const week = weekLines.filter((l) => !DAY_LINE.test(l)).map((l) => l.replace(/^-\s*/, '')).join(' ').trim();

  const start = sections.get('focus') ?? [];
  const focus = (start.find((l) => /^focus:/i.test(l)) ?? '').replace(/^focus:\s*/i, '').trim();
  const discuss = start.filter((l) => /^-\s*discuss:/i.test(l)).map((l) => l.replace(/^-\s*discuss:\s*/i, '').trim()).filter(Boolean).slice(0, 4);
  const questions = start.filter((l) => /^-\s*ask:/i.test(l)).map((l) => unquote(l.replace(/^-\s*ask:\s*/i, ''))).filter(Boolean).slice(0, 2);

  return {
    safety: bullets('safety'),
    week: EMPTY_LINES.some((re) => re.test(week)) ? '' : week,
    days,
    quotes: quotes.slice(0, 4),
    goingOn: tagged(sections.get('going') ?? []).slice(0, 4),
    triggers: tagged(sections.get('triggers') ?? []).slice(0, 4),
    patterns: tagged(sections.get('patterns') ?? []).slice(0, 4),
    helping: sourced(sections.get('helping') ?? []),
    progress: sourced(sections.get('progress') ?? []),
    mayNotSay: tagged(sections.get('mayNot') ?? []).slice(0, 3),
    bring,
    focus: /written suggestions are unavailable/i.test(focus) ? '' : focus,
    discuss,
    questions,
    earlier: bullets('earlier'),
    plan: bullets('plan'),
    basedOn,
    recordOnly: /Source: saved records only|written suggestions are unavailable/i.test(raw),
  };
}

/**
 * The brief as Thera's hand-over (generate-session-prep/brief.ts): how the
 * time went, points to talk about with why and what to ask, how what was
 * agreed went, what the client said helped, and what has changed. No numbers.
 */
export interface BriefPoint {
  title: string;
  why: string;
  said: { text: string; source: string }[];
  ask: string[];
}

export interface GuideBrief {
  /** Two or three sentences to take in at a glance. Empty for briefs saved before this was added. */
  short?: string;
  since: string;
  /** Each day they shared something on. Empty for briefs saved before days were added. */
  days?: { day: string; text: string; felt: string }[];
  points: BriefPoint[];
  /** What the client added to the topics or keeps coming back to. Empty for briefs saved before this was added. */
  theirs?: { title: string; about: string; source: string }[];
  /** Where Theralink suggests focusing, each with one thing that could be sent. Empty for earlier briefs. */
  focus?: { title: string; why: string; /** An exercise id from the Toolkit, or none. */ send: string | null }[];
  fromLast: { status: string; agreed: string; since: string }[];
  helped: { what: string; said: string; source: string }[];
  changed: { tag: string; text: string }[];
  recordOnly: boolean;
}

type GuideKey = 'short' | 'since' | 'days' | 'points' | 'theirs' | 'focus' | 'fromLast' | 'helped' | 'changed';
const GUIDE_HEADINGS: Record<string, GuideKey> = {
  'in short': 'short',
  'since last session': 'since',
  'their days': 'days',
  'points to talk about': 'points',
  'what they want to talk about': 'theirs',
  'where to focus': 'focus',
  'from last session': 'fromLast',
  'what helped this week': 'helped',
  "what's changed": 'changed',
  'what has changed': 'changed',
};

const GUIDE_EMPTY = [
  /^nothing shared since/i,
  /^no days to show/i,
  /^they haven'?t added anything/i,
  /^nothing more to suggest/i,
  /^nothing was recorded as agreed/i,
  /^they didn'?t say what helped/i,
  /^nothing has clearly changed/i,
];

export function parseGuideBrief(raw: string | null | undefined): GuideBrief | null {
  if (!raw) return null;
  const text = raw.replace(/\*\*/g, '').replace(/[’]/g, "'").replace(/^[ \t]*[*•][ \t]+/gm, '- ');
  const sections = new Map<GuideKey, string[]>();
  let current: GuideKey | null = null;
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const heading = line.match(/^#{0,3}\s*(\d{1,2})[.)]\s*(.+?):?$/);
    const key = heading ? GUIDE_HEADINGS[heading[2].trim().toLowerCase()] : undefined;
    if (key) { current = key; sections.set(key, []); continue; }
    if (/^(source|based on):/i.test(line)) { current = null; continue; }
    if (current) sections.get(current)!.push(line);
  }
  if (!sections.has('points') || !sections.has('since')) return null;
  const isEmpty = (s: string) => GUIDE_EMPTY.some((re) => re.test(s));

  const prose = (key: GuideKey) => { const text = (sections.get(key) ?? []).map((l) => l.replace(/^-\s*/, '')).join(' ').trim(); return isEmpty(text) ? '' : text; };
  const since = prose('since');

  const points: BriefPoint[] = [];
  for (const line of sections.get('points') ?? []) {
    const start = line.match(/^-?\s*point:\s*(.+)$/i);
    if (start) { points.push({ title: unquote(start[1]), why: '', said: [], ask: [] }); continue; }
    const p = points[points.length - 1];
    if (!p) continue;
    const why = line.match(/^why:\s*(.+)$/i);
    const said = line.match(/^said:\s*(.+)$/i);
    const ask = line.match(/^ask:\s*(.+)$/i);
    if (why) p.why = why[1].trim();
    else if (said) { const [q, src] = said[1].split(/\s+\|\s+/); if (q && unquote(q)) p.said.push({ text: unquote(q), source: (src ?? '').trim() }); }
    else if (ask) p.ask.push(unquote(ask[1]));
    else if (p.why) p.why = `${p.why} ${line.replace(/^-\s*/, '')}`;
  }

  const fromLast = (sections.get('fromLast') ?? []).filter((l) => l.startsWith('- ')).map((l) => {
    const m = l.slice(2).match(/^\[([^\]]{1,20})\]\s*(.+)$/);
    const body = m ? m[2] : l.slice(2);
    const [agreed, ...rest] = body.split(/\s+\|\s+/);
    return { status: m ? m[1].trim() : '', agreed: agreed.trim(), since: rest.join(' ').trim() };
  }).filter((x) => x.agreed && !isEmpty(x.agreed));

  const helped = (sections.get('helped') ?? []).filter((l) => l.startsWith('- ')).map((l) => {
    const [what, said, source] = l.slice(2).split(/\s+\|\s+/);
    return { what: (what ?? '').trim(), said: (said ?? '').trim(), source: (source ?? '').trim() };
  }).filter((x) => x.what && !isEmpty(x.what)).slice(0, 5);

  const days = (sections.get('days') ?? []).filter((l) => l.startsWith('- ')).map((l) => {
    const [day, what, felt] = l.slice(2).split(/\s+\|\s+/);
    return { day: (day ?? '').trim(), text: (what ?? '').trim(), felt: (felt ?? '').trim() };
  }).filter((d) => d.day && d.text);

  const lines = (key: GuideKey) => (sections.get(key) ?? []).filter((l) => l.startsWith('- ')).map((l) => l.slice(2).split(/\s+\|\s+/).map((x) => x.trim()));
  const theirs = lines('theirs').map(([title = '', about = '', source = '']) => ({ title: unquote(title), about, source }))
    .filter((x) => x.title && !isEmpty(x.title)).slice(0, 5);
  const focus = lines('focus').map(([title = '', ...rest]) => {
    const send = rest.find((x) => /^send:/i.test(x));
    return { title, why: rest.filter((x) => x !== send).join(' '), send: send?.replace(/^send:\s*/i, '').trim() || null };
  }).filter((x) => x.title && !isEmpty(x.title)).slice(0, 3);

  return {
    theirs,
    focus,
    short: prose('short'),
    since,
    days,
    points: points.filter((p) => p.title && !isEmpty(p.title)).slice(0, 5),
    fromLast,
    helped,
    changed: tagged(sections.get('changed') ?? []).filter((c) => !isEmpty(c.text)).slice(0, 3),
    recordOnly: /Source: saved records only/i.test(raw),
  };
}
