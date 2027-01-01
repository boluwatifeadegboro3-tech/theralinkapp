/**
 * Smart search: one catalog of everything a person can open (Moments,
 * Library reads, exercises) and an instant, on-device keyword match.
 *
 * The keyword match always answers first, so search works offline and when
 * the AI is unavailable. The smart-search function then re-ranks by meaning
 * and can only choose keys that exist in this catalog, so a result can never
 * point at a screen that does not exist.
 */
import { MOMENT_GROUPS } from '@/config/momentGroups';
import { LIBRARY_LIST } from '@/config/libraryLists';
import { TOOLKIT_TOOL_IDS, resolveToolkitToolRoute } from '@/lib/toolkitTools';

export type SearchKind = 'moment' | 'read' | 'exercise';

export interface SearchItem {
  /** Stable id sent to the AI: `m:<id>`, `r:<id>` or `e:<id>`. */
  key: string;
  kind: SearchKind;
  title: string;
  /** One short line about what it is for. */
  about: string;
  to: string;
}

export interface SearchResult { item: SearchItem; why?: string }

type ToolSections = Record<string, { tools?: Record<string, { title?: string; description?: string }> }>;

/** Exercises that are records or admin screens rather than help to open. */
const SKIP_EXERCISES = new Set(['assessment-history', 'session-prep']);
/** The Quick section's other exercises are Toolkit copies of Moments; search shows the Moment itself. */
const QUICK_KEEP = new Set(['reset', 'focus-block', 'burnout-check']);

export function buildCatalog(toolSections: ToolSections | unknown): SearchItem[] {
  const items: SearchItem[] = [];
  for (const g of MOMENT_GROUPS) {
    for (const m of g.items) {
      items.push({ key: `m:${m.id}`, kind: 'moment', title: m.label, about: g.title === m.label ? '' : g.title, to: m.to });
    }
  }
  for (const guide of LIBRARY_LIST) {
    items.push({ key: `r:${guide.id}`, kind: 'read', title: guide.title, about: guide.summary, to: `/library/${guide.id}` });
  }
  const sections = (toolSections && typeof toolSections === 'object' ? toolSections : {}) as ToolSections;
  const known = new Set<string>(TOOLKIT_TOOL_IDS);
  const seen = new Set<string>();
  for (const [sectionId, section] of Object.entries(sections)) {
    for (const [id, tool] of Object.entries(section?.tools ?? {})) {
      if (!known.has(id) || seen.has(id) || SKIP_EXERCISES.has(id) || !tool?.title) continue;
      if (sectionId === 'quick' && !QUICK_KEEP.has(id)) continue;
      const to = resolveToolkitToolRoute(id);
      if (!to) continue;
      seen.add(id);
      items.push({ key: `e:${id}`, kind: 'exercise', title: tool.title, about: tool.description ?? '', to });
    }
  }
  return items;
}

/**
 * Everyday words people type, mapped to the words the catalog uses. Keeps
 * "my boyfriend dumped me" landing on breakup help without any AI.
 */
const SYNONYMS: [RegExp, string][] = [
  [/\b(ex|exes|breakup|break up|broke up|dumped|split up|divorce|boyfriend|girlfriend|partner left|heartbroken|heart broken)\b/, 'breakup heartbreak ex'],
  [/\b(can'?t sleep|cannot sleep|insomnia|awake|sleepless|tired at night|3am)\b/, 'sleep'],
  [/\b(nightmares?|bad dreams?|night terrors?)\b/, 'bad dream nightmare sleep'],
  [/\b(boss|job|work|workplace|manager|colleague|coworker|fired|deadline|career)\b/, 'work pressure stuck'],
  [/\b(exam|exams|test|tests|revision|studying|uni|school|grades)\b/, 'exam nerves failing'],
  [/\b(panic|panicking|panicky|anxious|anxiety|nervous|worried|worry|scared|afraid|on edge)\b/, 'anxious panicky worry'],
  [/\b(lonely|alone|isolated|no friends|left out)\b/, 'lonely'],
  [/\b(sad|low|down|depressed|empty|hopeless|miserable)\b/, 'low heavy mood'],
  [/\b(crying|cry|tears|tearful|sobbing)\b/, 'crying tearful'],
  [/\b(angry|anger|furious|rage|mad|irritated|annoyed)\b/, 'angry anger'],
  [/\b(argument|argue|arguing|fight|fought|row)\b/, 'argument'],
  [/\b(grief|grieving|died|death|passed away|loss|lost my)\b/, 'grieving grief loss'],
  [/\b(overthink|overthinking|ruminating|can'?t stop thinking|racing thoughts|thoughts won'?t stop)\b/, 'overthinking thinking'],
  [/\b(overwhelmed|too much|stressed|stress|swamped|drowning)\b/, 'overwhelmed too much stress'],
  [/\b(heart racing|heart pounding|palpitations|chest tight)\b/, 'racing heart panicky'],
  [/\b(numb|nothing|flat|disconnected)\b/, 'numb far away'],
  [/\b(shame|ashamed|embarrassed|humiliated)\b/, 'ashamed shame'],
  [/\b(guilt|guilty|regret)\b/, 'guilty guilt'],
  [/\b(jealous|jealousy|envy|envious)\b/, 'jealous'],
  [/\b(homesick|miss home|missing home|moved away)\b/, 'homesick'],
  [/\b(no|boundary|boundaries|people pleasing|people-pleasing)\b/, 'saying no boundaries'],
  [/\b(fail|failing|failure|not good enough|useless|worthless)\b/, 'failing not enough doubt'],
  [/\b(stuck|lost|no direction|motivation|unmotivated|procrastinat\w*)\b/, 'stuck starting again'],
  [/\b(noise|loud|bright|sensory|overstimulated)\b/, 'noise sensory'],
  [/\b(family|parents|mum|mom|dad|sibling|friend|friends|relationship)\b/, 'relationship argument people'],
  [/\b(money|debt|bills|rent|broke)\b/, 'money stress overwhelmed'],
];

const STOP = new Set(['i', 'im', 'i\'m', 'me', 'my', 'a', 'an', 'the', 'and', 'or', 'to', 'of', 'is', 'am', 'are', 'was', 'it', 'in', 'on', 'for', 'with', 'so', 'just', 'feel', 'feeling', 'really', 'very', 'about', 'that', 'this', 'what', 'how', 'do', 'can', 'cant', 'get', 'been', 'have', 'has', 'be', 'at', 'out', 'up', 'not', 'dont']);

function words(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9'\s-]/g, ' ').split(/[\s-]+/).map((w) => w.replace(/'/g, '')).filter((w) => w.length > 1 && !STOP.has(w));
}

/** Expands the query with everyday-word synonyms. */
export function expandQuery(query: string): string[] {
  const q = query.toLowerCase();
  const extra = SYNONYMS.filter(([re]) => re.test(q)).map(([, w]) => w).join(' ');
  return Array.from(new Set(words(`${q} ${extra}`)));
}

const KIND_BONUS: Record<SearchKind, number> = { moment: 3, exercise: 0.5, read: 0 };

/** Instant on-device ranking. Returns up to `limit` items, best first. */
export function keywordSearch(query: string, items: SearchItem[], limit = 4): SearchItem[] {
  const terms = expandQuery(query);
  if (!terms.length) return [];
  const scored = items.map((item) => {
    const title = words(item.title);
    const about = words(item.about);
    let score = 0;
    for (const term of terms) {
      if (title.some((w) => w === term)) score += 4;
      else if (term.length > 2 && title.some((w) => w.startsWith(term) || (w.length > 3 && term.startsWith(w) && term.length - w.length <= 3))) score += 2.5;
      if (about.some((w) => w === term)) score += 1.5;
      else if (term.length > 2 && about.some((w) => w.startsWith(term))) score += 0.75;
    }
    return { item, score: score > 0 ? score + KIND_BONUS[item.kind] : 0 };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.item);
}

/**
 * Validates the AI's answer against the catalog: unknown keys and
 * duplicates are dropped, and each "why" is trimmed to one short line.
 */
export function resolveAiResults(data: unknown, items: SearchItem[], limit = 4): SearchResult[] | null {
  const raw = (data as { results?: unknown } | null)?.results;
  if (!Array.isArray(raw)) return null;
  const byKey = new Map(items.map((i) => [i.key, i]));
  const out: SearchResult[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    const key = typeof (r as { key?: unknown })?.key === 'string' ? (r as { key: string }).key : '';
    const item = byKey.get(key);
    if (!item || seen.has(key)) continue;
    seen.add(key);
    const why = typeof (r as { why?: unknown }).why === 'string' ? (r as { why: string }).why.replace(/\s+/g, ' ').trim().slice(0, 120) : undefined;
    out.push({ item, why: why || undefined });
    if (out.length >= limit) break;
  }
  return out.length ? out : null;
}

/** Every Moment, for finders that only suggest Moments. */
export function momentCatalog(): SearchItem[] {
  return buildCatalog({}).filter((i) => i.kind === 'moment');
}

/**
 * Asks the smart-search function to match by meaning. Resolves to null on
 * any failure, so callers keep their instant keyword results.
 */
export async function smartMatch(
  query: string,
  items: Pick<SearchItem, 'key' | 'kind' | 'title' | 'about'>[],
  opts: { mode?: 'options'; language?: string; signal?: AbortSignal } = {},
): Promise<{ crisis: true } | { crisis?: false; data: unknown } | null> {
  try {
    const { supabase } = await import('@/integrations/supabase/client');
    const { data, error } = await supabase.functions.invoke('smart-search', {
      body: { query, language: opts.language, mode: opts.mode, items: items.map(({ key, kind, title, about }) => ({ key, kind, title, about })) },
      signal: opts.signal,
    });
    if (error || !data) return null;
    if ((data as { crisis?: boolean }).crisis) return { crisis: true };
    return { data };
  } catch {
    return null;
  }
}
