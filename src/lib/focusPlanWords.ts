import { appLanguageOf } from '@/lib/languages';

// Today's steps in each language they have been read in on this device, so
// going back to a language is instant. Kept for one plan only: a new plan
// starts again.
interface Words { title: string; body: string; reason: string | null; plan_title?: string | null; plan_summary?: string | null }
interface Row extends Words { id: string; language?: string | null }
type Kept = Record<string, Record<string, Words>>;

/** "en-GB" and "en" are the same plan. */
export const planLanguage = (code?: string | null) => appLanguageOf(code).replace('en-US', 'en');

const keyOf = (userId: string, date: string) => `theralink_focus_words:${userId}:${date}`;

function read(key: string): Kept {
  try { return (JSON.parse(localStorage.getItem(key) ?? '{}') ?? {}) as Kept; } catch { return {}; }
}

const wordsOf = ({ title, body, reason, plan_title, plan_summary }: Words): Words => ({ title, body, reason, plan_title, plan_summary });
const sameSteps = (kept: Record<string, Words> | undefined, rows: Row[]) =>
  !!kept && Object.keys(kept).length === rows.length && rows.every((r) => kept[r.id]?.title === r.title && kept[r.id]?.body === r.body);

/** Remembers how these steps read. `from` is the same plan before it was translated. */
export function keepPlanWords(userId: string, date: string, rows: Row[], from?: Row[]) {
  if (!rows.length) return;
  const key = keyOf(userId, date);
  const language = planLanguage(rows[0].language);
  const before = read(key);
  if (!from?.length && sameSteps(before[language], rows)) return;
  const base: Kept = !from?.length ? {}
    : sameSteps(before[planLanguage(from[0].language)], from) ? before
      : { [planLanguage(from[0].language)]: Object.fromEntries(from.map((r) => [r.id, wordsOf(r)])) };
  try { localStorage.setItem(key, JSON.stringify({ ...base, [language]: Object.fromEntries(rows.map((r) => [r.id, wordsOf(r)])) })); } catch { /* optional */ }
}

/** The steps in this language when they are already in it or were read in it before, or null. */
export function planInLanguage<T extends Row>(userId: string, date: string, rows: T[], code: string): T[] | null {
  const language = planLanguage(code);
  if (rows.every((r) => planLanguage(r.language) === language)) return rows;
  const kept = read(keyOf(userId, date));
  const wanted = kept[language];
  if (!wanted || !rows.length || !sameSteps(kept[planLanguage(rows[0].language)], rows) || !rows.every((r) => wanted[r.id])) return null;
  return rows.map((r) => ({ ...r, ...wanted[r.id], language }));
}
