import { focusCheckInText } from './focus-context.ts';
import { recentMomentWriting, type WrittenItem } from './moment-writing.ts';
import { whenSaid } from './said-in-words.ts';

// Everything a person told Theralink in the last two weeks, in their own words
// and newest first, so the check-in and Today's focus start from the same
// knowledge instead of each remembering a different part of it.

// deno-lint-ignore no-explicit-any
type Client = any;
type Row = Record<string, unknown>;

export interface StoryParts {
  goals: string[];
  checkIns: Row[];
  chat: Row[];
  writing: WrittenItem[];
  steps: Row[];
  fromTherapist: Row[];
}

const DAYS = 14;
const said = (v: unknown): string => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');
const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max).trimEnd()}…` : s);
const readable = (s: string) => s.replace(/^custom:/, '').replace(/[_-]+/g, ' ');

/** Words of one saved entry: a check-in's own answers, or what was written in a journal entry or Moment. */
export function entryWords(row: Row): string {
  return said(focusCheckInText(row)) || said(row.reflection_text) || said(row.trigger_text) || said(row.prompt_response);
}

/** Things raised in a check-in that it never got to. */
function leftOpen(row: Row): string[] {
  const notes = row.additional_notes && typeof row.additional_notes === 'object' ? row.additional_notes as Row : {};
  const list = Array.isArray(notes.concerns) ? notes.concerns as Row[] : [];
  return list.filter((c) => c && c.covered === false && said(c.label)).map((c) => said(c.label));
}

/** Plain text for the model. Empty when there is nothing to tell. */
export function formatStory(parts: StoryParts, timezone: unknown, now = new Date()): string {
  const out: string[] = [];
  const list = (title: string, lines: string[]) => { if (lines.length) out.push(`${title}\n${lines.map((l) => `- ${l}`).join('\n')}`); };
  const when = (row: Row, key = 'created_at') => whenSaid(row[key], timezone, now);

  if (parts.goals.length) out.push(`What they hoped for when they joined: ${parts.goals.map(readable).join(', ')}.`);

  const seen = new Set<string>();
  const entries = parts.checkIns.flatMap((row) => {
    const words = entryWords(row);
    if (!words || seen.has(words)) return [];
    seen.add(words);
    const kind = row.entry_type === 'check_in' ? 'check-in' : said(row.moment_type) ? `Moment, ${readable(said(row.moment_type))}` : 'journal';
    const tags = Array.isArray(row.feeling_tags) ? row.feeling_tags.filter((t) => typeof t === 'string').slice(0, 4) : [];
    return [`(${kind}; ${when(row)}${tags.length ? `; felt ${tags.join(', ')}` : ''}) "${cut(words, 700)}"`];
  }).slice(0, 12);
  list('Their check-ins, journal and Moments, newest first:', entries);

  const open = [...new Set(parts.checkIns.filter((r) => r.entry_type === 'check_in').slice(0, 3).flatMap(leftOpen))].slice(0, 8);
  if (open.length) out.push(`Raised in a recent check-in and not talked through yet: ${open.join('; ')}.`);

  list('What they told Thera, newest first:', parts.chat.map((m) => ({ m, text: said(m.content) })).filter((x) => x.text.length > 2)
    .slice(0, 12).map(({ m, text }) => `(${when(m)}) "${cut(text, 400)}"`));
  list('What they wrote in exercises:', parts.writing.slice(0, 8).map((w) => `(${w.source}; ${whenSaid(w.at, timezone, now)}) "${cut(w.text, 300)}"`));

  const answer = (r: Row) => (r.found_helpful === true ? 'it helped' : r.found_helpful === false ? 'it did not help' : 'they have not said whether it helped');
  list('Steps they did, and whether they helped:', parts.steps.filter((r) => said(r.action_title)).slice(0, 12)
    .map((r) => `${said(r.action_title)}: ${answer(r)}${said(r.response_text) ? `. They said "${cut(said(r.response_text), 200)}"` : ''} (${when(r, 'completed_at')})`));
  list('Sent by their therapist and not done yet:', parts.fromTherapist.filter((r) => said(r.title)).slice(0, 5).map((r) => said(r.title)));
  return out.join('\n\n');
}

/** Each part that cannot be read is left out; the rest still counts. */
export async function gatherStory(admin: Client, userId: string, timezone: unknown, options: { memory: boolean; goals?: unknown[] }): Promise<string> {
  const since = new Date(Date.now() - DAYS * 86400000).toISOString();
  const rows = async (query: PromiseLike<{ data: unknown }>): Promise<Row[]> => {
    try { const { data } = await query; return Array.isArray(data) ? data as Row[] : []; } catch { return []; }
  };
  const chat = async (): Promise<Row[]> => {
    // What was said to Thera is only remembered when the person allows it.
    if (!options.memory) return [];
    const talks = await rows(admin.from('chat_conversations').select('id').eq('user_id', userId).gte('updated_at', since).order('updated_at', { ascending: false }).limit(5));
    if (!talks.length) return [];
    return rows(admin.from('chat_messages').select('content, created_at').in('conversation_id', talks.map((c) => c.id)).eq('role', 'user').gte('created_at', since).order('created_at', { ascending: false }).limit(20));
  };
  const [checkIns, messages, writing, steps, fromTherapist] = await Promise.all([
    rows(admin.from('check_ins')
      .select('entry_type, moment_type, feeling_tags, opening_answer, one_sentence, free_text, reflection_text, trigger_text, prompt_response, additional_notes, created_at')
      .eq('user_id', userId).gte('created_at', since).order('created_at', { ascending: false }).limit(25)),
    chat(),
    recentMomentWriting(admin, userId, DAYS, 8),
    rows(admin.from('action_completions').select('action_title, found_helpful, response_text, completed_at').eq('user_id', userId).gte('completed_at', since).order('completed_at', { ascending: false }).limit(20)),
    rows(admin.from('therapist_assignments').select('title').eq('client_id', userId).is('completed_at', null).order('created_at', { ascending: false }).limit(5)),
  ]);
  const goals = (options.goals ?? []).filter((g): g is string => typeof g === 'string' && !!g.trim()).slice(0, 12);
  return formatStory({ goals, checkIns, chat: messages, writing, steps, fromTherapist }, timezone);
}

/** How to work with someone who cannot say what is wrong. Shared, so both features treat it the same way. */
export const NOT_SURE_RULE = `"I don't know", "I'm not sure yet", "nothing" or a very short answer is a real answer: many people cannot name what is wrong. Never ignore it, repeat it back as the problem, or ask the same thing again. Look at everything else they told you for what it may be about, and make the next thing easier to answer or do.`;
