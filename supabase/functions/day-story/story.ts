import { entryWords } from "../_shared/person-story.ts";

type Row = Record<string, unknown>;
const said = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const human = (v: unknown) => said(v, 80).replace(/^custom:/, "").replace(/[_-]+/g, " ");
/** The time on the person's own clock. */
export const clockOf = (at: unknown, timezone: string) => {
  const d = new Date(String(at));
  if (Number.isNaN(d.getTime())) return "";
  try { return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: timezone }); } catch { return d.toISOString().slice(11, 16); }
};

/** Each question with its answer, when they were kept; otherwise what was written. */
function wordsOf(row: Row): string {
  const notes = row.additional_notes && typeof row.additional_notes === "object" ? row.additional_notes as Row : {};
  const turns = (Array.isArray(notes.turns) ? notes.turns as Row[] : [])
    .filter((x) => said(x?.question, 10) && said(x?.answer, 10)).slice(0, 12)
    .map((x) => `asked "${said(x.question, 240)}", they said "${said(x.answer, 700)}"`);
  return turns.length ? turns.join("; ") : said(entryWords(row), 2500);
}

/** One day's entries as plain lines, first thing first. Never a rating. */
export function dayLines(entries: Row[], actions: Row[], timezone: string): string[] {
  const lines = entries.flatMap((row) => {
    const words = wordsOf(row);
    const felt = (Array.isArray(row.feeling_tags) ? row.feeling_tags : []).filter((x): x is string => typeof x === "string" && !x.includes(":")).slice(0, 6);
    if (!words && !felt.length) return [];
    const kind = row.entry_type === "moment" || row.moment_type ? `Moment, ${human(row.title) || human(row.moment_type)}` : row.entry_type === "journal" ? "Journal" : "Check-in";
    const after = ["better", "same", "worse"].includes(String(row.helped_response)) ? ` Afterwards they felt ${row.helped_response === "same" ? "the same" : row.helped_response}.` : "";
    return [{ at: String(row.created_at), text: `${kind}${felt.length ? `, felt ${felt.join(", ")}` : ""}: ${words}${after}` }];
  });
  const did = actions.filter((a) => said(a.action_title, 10)).map((a) => ({
    at: String(a.completed_at),
    text: `Did "${said(a.action_title, 120)}".${a.found_helpful === true ? " They said it helped." : a.found_helpful === false ? " They said it did not help." : ""}${said(a.response_text, 10) ? ` They wrote "${said(a.response_text, 300)}"` : ""}`,
  }));
  return [...lines, ...did].sort((a, b) => a.at.localeCompare(b.at)).map((x) => `${clockOf(x.at, timezone)} ${x.text}`);
}

export interface EarlierEntry { at: string; words: string }
export const earlierEntries = (rows: Row[]): EarlierEntry[] =>
  rows.map((row) => ({ at: String(row.created_at), words: said(entryWords(row), 500) })).filter((x) => x.words.length >= 20).slice(0, 40);

export const STORY_PROMPT = `You write a short, warm account of one day for the person who lived it, from what they wrote in Theralink that day. They are opening this day again to understand it.

Return ONLY JSON: {"story": string, "before": {"n": number, "quote": string, "line": string} | null}

story: 70 to 160 words, in one or two short paragraphs, to them as "you".
- Tell the day in the order it happened: what was going on, what they did, who was there, how it felt, and how it ended. Keep their own telling words, and put a few of them in quotation marks.
- Use ONLY what is written. Never invent a place, person, reason or feeling, never guess what someone else meant, and never say one thing caused another unless they said so.
- If something they did took effort, say plainly what it was. No praise words such as "amazing" or "proud of you", no advice, no questions, no diagnosis, and no ratings or numbers for how they felt.
- If they wrote little, write less. Two true sentences are better than five padded ones.
- Plain, everyday words. Never use a dash between clauses, and never mention Theralink, an app, a check-in or an entry unless it matters to the day.

before: one earlier entry, from the numbered list, where the SAME person, situation or worry came up, and not only the same feeling.
- n is its number. quote is 4 to 25 words copied exactly from it. line is one sentence, to them as "you", saying plainly what came up then and how this day is the same or different.
- If nothing clearly matches, before is null. Never stretch to find a link.`;

const flat = (s: string) => s.replace(/[“”«»„]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

export interface DayStory { story: string; before: { at: string; quote: string; line: string } | null }

/** Reads the model's answer. A quote that is not really in that earlier entry is left out, with its line. */
export function readStory(raw: string, earlier: EarlierEntry[]): DayStory | null {
  const from = raw.indexOf("{");
  const to = raw.lastIndexOf("}");
  if (from < 0 || to <= from) return null;
  let parsed: { story?: unknown; before?: { n?: unknown; quote?: unknown; line?: unknown } | null };
  try { parsed = JSON.parse(raw.slice(from, to + 1)); } catch { return null; }
  const story = typeof parsed?.story === "string" ? parsed.story.replace(/\n{3,}/g, "\n\n").trim() : "";
  if (story.length < 20 || story.length > 2400) return null;
  const match = typeof parsed.before?.n === "number" ? earlier[parsed.before.n - 1] : undefined;
  const quote = flat(said(parsed.before?.quote, 300)).replace(/^["']|["']$/g, "").trim();
  const line = said(parsed.before?.line, 400);
  const real = !!match && quote.length >= 8 && !!line && flat(match.words).toLowerCase().includes(quote.toLowerCase());
  return { story, before: real ? { at: match.at, quote, line } : null };
}
