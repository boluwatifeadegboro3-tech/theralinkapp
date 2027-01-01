// The client's time since the last session, one day at a time, built straight
// from what they shared. The model only writes the sentence for each day; the
// days themselves, the feelings they chose and what they tried come from here,
// so a day can never be missed out or made up. Pure, so it can be tested.

export interface WeekEntry {
  /** Morning, Afternoon, Evening or Night, in the client's own time zone. */
  when: string;
  from: string;
  /** Their own words, never Thera's reply. */
  words: string;
  setOffBy?: string;
  onTheirMind?: string[];
  /** Steps the app offered after a check-in. Not something the person agreed to. */
  appSuggested?: string[];
}

export interface WeekDay {
  label: string;
  entries: WeekEntry[];
  felt: string[];
  body: string[];
  tried: string[];
  after: string[];
}

export interface Week {
  /** Days with something shared, oldest first. */
  days: WeekDay[];
  /** Every line to show, in order: shared days, and runs of days with nothing shared. */
  rows: ({ kind: 'day'; day: WeekDay } | { kind: 'quiet'; label: string } | { kind: 'earlier'; label: string; count: number })[];
  overview: string;
}

type Row = Record<string, unknown>;
export interface WeekInput {
  checkIns: Row[];
  reflections: Row[];
  writing: Row[];
  tools: Row[];
  assignments: Row[];
  since: string;
  now?: string;
  timeZone?: string | null;
  /** How day labels are written; the therapist's language. */
  locale?: string;
}

/**
 * Where the summary starts: the last session, or, when they have not met yet,
 * the first thing the client shared, even if they shared it from before connecting.
 */
export function summaryStart(o: { lastSession?: string | null; connectedAt?: string | null; shared: Row[]; fallback: string }): string {
  if (o.lastSession) return o.lastSession;
  const times = [...o.shared.map((r) => r.created_at), o.connectedAt]
    .map((v) => (typeof v === 'string' ? Date.parse(v) : NaN)).filter((n) => Number.isFinite(n));
  return times.length ? new Date(Math.min(...times)).toISOString() : o.fallback;
}

const MAX_DAYS = 14;
const DAY_MS = 86_400_000;
const text = (v: unknown, max = 1200): string => {
  const s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
  return s.length > max ? `${s.slice(0, max).trim()}…` : s;
};
const words = (v: unknown): string[] => (Array.isArray(v) ? v : []).filter((x): x is string => typeof x === 'string' && !!x.trim());
const plain = (s: string) => s.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const title = (s: string) => { const p = plain(s); return p.charAt(0).toUpperCase() + p.slice(1); };
const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))];
/** A "|" separates the parts of a line, so it cannot appear inside one. */
const cell = (s: string) => s.replace(/\s*\|\s*/g, ', ').replace(/\s+/g, ' ').trim();

export function safeTimeZone(tz: unknown): string {
  try {
    if (typeof tz === 'string' && tz) { new Intl.DateTimeFormat('en-GB', { timeZone: tz }); return tz; }
  } catch { /* unknown zone */ }
  return 'Europe/London';
}

const dayKey = (at: string | number, tz: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at));
const labelOf = (key: string, locale = 'en-GB') => new Date(`${key}T12:00:00Z`).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
const partOfDay = (at: string, tz: string) => {
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date(at)));
  return h < 5 ? 'Night' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : h < 22 ? 'Evening' : 'Night';
};

/** Feelings they picked. Quick check-ins and the evening routine reuse the same column for other things. */
export function feelingsOf(c: Row): string[] {
  if (c.mode === 'quick' || c.mode === 'evening_ritual') return [];
  return uniq([...words(c.feeling_tags), ...words(c.mood_words)].map(plain));
}

/** What the client wrote or said in a check-in. `reflection` is Thera's reply, so it is never used. */
export function checkInWords(c: Row, max = 1200): string {
  if (c.mode === 'quick') return '';
  if (c.mode === 'evening_ritual') return text(c.reflection_text, max);
  const parts = uniq([text(c.opening_answer, max), text(c.one_sentence, max)]);
  return text(parts.join(' ') || c.free_text || c.reflection_text || c.prompt_response, max);
}

const HIDDEN = /(^id$|_id$|Id$|^version$|^source$|^step$|^stage$|^route$|^slug$|^status$|completed|in_progress|_at$|^timestamp$|^mood|score|rating|intensity|^stress|^sleep|^energy|_int$)/i;
/** The written answers in a saved exercise. Numbers are left out: therapists never see ratings. */
export function exerciseWords(data: unknown, max = 900): string {
  const out: string[] = [];
  const walk = (v: unknown, depth: number) => {
    if (depth > 4) return;
    if (typeof v === 'string') { const s = text(v, 400); if (/\p{L}/u.test(s) && !/^https?:|^\d{4}-\d\d-\d\dT/.test(s)) out.push(s); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, depth + 1));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (!HIDDEN.test(k)) walk(x, depth + 1); });
  };
  walk(data, 0);
  return text(uniq(out).join('; '), max);
}

const AFTER: Record<string, string> = { better: 'felt better', same: 'felt about the same', worse: 'felt worse', yes: 'it helped', no: 'it did not help', a_little: 'it helped a little', somewhat: 'it helped a little' };

export function buildWeek(input: WeekInput): Week {
  const tz = safeTimeZone(input.timeZone);
  const now = input.now ?? new Date().toISOString();
  const since = +new Date(input.since);
  const days = new Map<string, WeekDay>();
  const counts = { checkIns: 0, moments: 0, exercises: 0, writing: 0 };
  const recent = (rows: Row[], at = 'created_at') => rows
    .filter((r) => typeof r[at] === 'string' && +new Date(r[at] as string) >= since && +new Date(r[at] as string) <= +new Date(now))
    .sort((a, b) => +new Date(a[at] as string) - +new Date(b[at] as string));
  const dayOf = (at: string) => {
    const key = dayKey(at, tz);
    if (!days.has(key)) days.set(key, { label: labelOf(key, input.locale), entries: [], felt: [], body: [], tried: [], after: [] });
    return days.get(key)!;
  };
  const add = (day: WeekDay, e: WeekEntry) => {
    // Moments are saved in two places; the same words on the same day are one entry.
    if (e.words && day.entries.some((x) => x.words === e.words)) return false;
    if (e.words || e.setOffBy || e.onTheirMind?.length || e.appSuggested?.length) day.entries.push(e);
    return true;
  };

  for (const c of recent(input.checkIns)) {
    const at = c.created_at as string;
    const day = dayOf(at);
    const isMoment = c.entry_type === 'moment';
    const isJournal = c.entry_type === 'journal';
    const name = isMoment ? (c.moment_type ? title(String(c.moment_type)) : 'a Moment') : '';
    if (isMoment) counts.moments += 1; else if (isJournal) counts.writing += 1; else counts.checkIns += 1;
    const steps = (c.next_steps as { steps?: { title?: string }[] } | null)?.steps ?? [];
    add(day, {
      when: partOfDay(at, tz),
      from: isMoment ? `Moment: ${name}` : isJournal ? 'Journal' : c.mode === 'evening_ritual' ? 'Evening reflection' : 'Check-in',
      words: checkInWords(c),
      setOffBy: text(c.trigger_text, 400) || undefined,
      onTheirMind: c.mode === 'quick' ? words(c.feeling_tags).map(plain).filter((x) => x !== 'nothing specific') : c.carrying_tag ? [plain(String(c.carrying_tag))] : undefined,
      appSuggested: Array.isArray(steps) ? steps.map((s) => text(s?.title, 90)).filter(Boolean).slice(0, 3) : undefined,
    });
    day.felt.push(...feelingsOf(c));
    day.body.push(...words(c.body_zones).map(plain));
    if (isMoment) day.tried.push(name);
    if (c.helped_response) {
      const after = AFTER[String(c.helped_response)] ?? '';
      if (after) day.after.push(isMoment && c.moment_type ? `${name}: ${after}` : after);
    }
  }
  for (const r of recent(input.reflections)) {
    const at = r.created_at as string;
    if (add(dayOf(at), { when: partOfDay(at, tz), from: 'Reflection', words: text(uniq([text(r.a1), text(r.a2)]).join(' ')) })) counts.writing += 1;
  }
  for (const w of recent(input.writing)) {
    const at = w.created_at as string;
    const said = text(w.text || w.audio_transcript);
    if (said && add(dayOf(at), { when: partOfDay(at, tz), from: 'Journal', words: said })) counts.writing += 1;
  }
  for (const e of recent(input.tools)) {
    const at = e.created_at as string;
    const day = dayOf(at);
    const name = title(String(e.tool_type ?? 'exercise'));
    counts.exercises += 1;
    add(day, { when: partOfDay(at, tz), from: `Exercise: ${name}`, words: exerciseWords(e.entry_data) });
    day.tried.push(name);
    const after = AFTER[String((e.entry_data as Row | null)?.mood_after ?? '')];
    if (after) day.after.push(`${name}: ${after}`);
  }
  for (const a of recent(input.assignments, 'completed_at')) {
    const at = a.completed_at as string;
    const day = dayOf(at);
    const name = text(a.title, 90);
    day.tried.push(`${name} (you set this)`);
    add(day, { when: partOfDay(at, tz), from: `Practice you set: ${name}`, words: text(a.client_notes, 600) });
  }

  for (const d of days.values()) {
    d.felt = uniq(d.felt).slice(0, 5);
    d.body = uniq(d.body).slice(0, 3);
    d.tried = uniq(d.tried).slice(0, 4);
    d.after = uniq(d.after).slice(0, 3);
  }

  const keys = [...days.keys()].sort();
  const shown = keys.slice(-MAX_DAYS);
  const rows: Week['rows'] = [];
  const earlier = keys.length - shown.length;
  if (earlier) rows.push({ kind: 'earlier', label: `Before ${labelOf(shown[0])}`, count: earlier });
  const utc = (key: string) => +new Date(`${key}T12:00:00Z`);
  const keyAt = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const quiet = (from: number, to: number) => {
    if (to < from) return;
    const a = labelOf(keyAt(from));
    rows.push({ kind: 'quiet', label: from === to ? a : `${a} to ${labelOf(keyAt(to))}` });
  };
  if (shown.length) {
    // The session day itself and today are only listed when something was shared.
    let next = earlier ? utc(shown[0]) : utc(dayKey(input.since, tz)) + DAY_MS;
    for (const key of shown) {
      quiet(next, utc(key) - DAY_MS);
      rows.push({ kind: 'day', day: days.get(key)! });
      next = Math.max(next, utc(key) + DAY_MS);
    }
    quiet(next, utc(dayKey(now, tz)) - DAY_MS);
  }

  return { days: shown.map((k) => days.get(k)!), rows, overview: overviewOf(keys.map((k) => days.get(k)!), counts, rows) };
}

const some = (n: number, one: string, many = `${one}s`) => (n ? [`${n} ${n === 1 ? one : many}`] : []);
const andList = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function overviewOf(days: WeekDay[], n: { checkIns: number; moments: number; exercises: number; writing: number }, rows: Week['rows']): string {
  if (!days.length) return '';
  const shared = [...some(n.checkIns, 'check-in'), ...some(n.moments, 'Moment'), ...some(n.exercises, 'exercise'), ...some(n.writing, 'piece of writing', 'pieces of writing')];
  const felt = new Map<string, number>();
  days.forEach((d) => d.felt.forEach((f) => felt.set(f, (felt.get(f) ?? 0) + 1)));
  const often = [...felt].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, c]) => `${f} (${c} days)`);
  const quiet = rows.filter((r) => r.kind === 'quiet').map((r) => r.label);
  return [
    `They shared something on ${days.length} ${days.length === 1 ? 'day' : 'days'}${shared.length ? `: ${andList(shared)}` : ''}.`,
    often.length ? `The feelings they chose most were ${andList(often)}.` : '',
    quiet.length ? `Nothing was shared on ${andList(quiet)}.` : '',
  ].filter(Boolean).join(' ');
}

const quoteDay = (d: WeekDay) => d.entries.map((e) => {
  const extra = [
    e.setOffBy ? `Set off by: ${e.setOffBy.replace(/[.\s]+$/, '')}.` : '',
    !e.words && e.onTheirMind?.length ? `On their mind: ${e.onTheirMind.join(', ')}.` : '',
    e.appSuggested?.length ? `The app suggested: ${e.appSuggested.join('; ')}.` : '',
  ].filter(Boolean).join(' ');
  return `${e.when}, ${e.from}${e.words ? `: "${e.words}"` : '.'}${extra ? ` ${extra}` : ''}`;
}).join(' ');

/** The day lines of "Their week". `told` holds the model's sentence for a day, by its label. */
export function weekLines(week: Week, told: Map<string, string> = new Map()): string[] {
  return week.rows.map((r) => {
    if (r.kind === 'quiet') return `- ${r.label} | Nothing shared.`;
    if (r.kind === 'earlier') return `- ${r.label} | Shared on ${r.count} earlier ${r.count === 1 ? 'day' : 'days'}. Open their shared entries to read them.`;
    const d = r.day;
    const story = told.get(d.label.toLowerCase()) || quoteDay(d) || (d.tried.length ? `No words shared. Used: ${d.tried.join(', ')}.` : 'Checked in without a note.');
    return [
      `- ${d.label}`, cell(story),
      ...(d.felt.length ? [`Felt: ${cell(d.felt.join(', '))}`] : []),
    ].join(' | ');
  });
}

/**
 * Puts the recorded days into a brief the model wrote: its overview and its
 * sentence for each real day are kept; days it left out are filled from the
 * records, days it made up are dropped, and the facts come from the records.
 */
export function applyWeek(brief: string, week: Week): string {
  if (!week.rows.length) return brief;
  const lines = brief.split('\n');
  const start = lines.findIndex((l) => /^\W*2[.)]\s*their week\W*$/i.test(l.trim()));
  if (start < 0) return brief;
  let end = lines.findIndex((l, i) => i > start && /^\W*\d{1,2}[.)]\s+\S/.test(l.trim()) && !/^[-*•]/.test(l.trim()));
  if (end < 0) end = lines.length;
  const told = new Map<string, string>();
  const overview: string[] = [];
  for (const raw of lines.slice(start + 1, end)) {
    const l = raw.replace(/\*\*/g, '').trim();
    if (!l) continue;
    const m = l.match(/^[-*•]\s*([^|]{3,40})\|\s*(.+)$/);
    if (m) told.set(m[1].replace(',', '').trim().toLowerCase(), m[2].split(/\s\|\s/)[0].trim());
    else if (!/^nothing recorded since/i.test(l)) overview.push(l.replace(/^[-*•]\s*/, ''));
  }
  return [...lines.slice(0, start + 1), overview.join(' ') || week.overview, ...weekLines(week, told), '', ...lines.slice(end)].join('\n');
}
