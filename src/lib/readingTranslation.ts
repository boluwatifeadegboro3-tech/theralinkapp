/**
 * Library reads and course lessons in the person's language.
 *
 * They are far too long to translate by hand into every language, so each
 * paragraph is translated automatically the first time someone opens it, then
 * saved for everyone (table reading_translations, function translate-reading).
 * Until a paragraph is ready, or when it cannot be translated, its English shows.
 *
 * ONLY for text Theralink itself published. Never pass anything a person
 * wrote: it would be sent for translation and saved where anyone can read it.
 */
import { supabase } from '@/integrations/supabase/client';

type Status = 'idle' | 'working' | 'failed' | 'signin';

const LOOKUP_SIZE = 50;
const BATCH_TEXTS = 30;
const BATCH_CHARS = 6000;
const AT_ONCE = 3;
const WAIT_FOR_PAGE_MS = 40;

const translated = new Map<string, Map<string, string>>();
const asked = new Map<string, Set<string>>();
const queue = new Map<string, Set<string>>();
const status = new Map<string, Status>();
const running = new Map<string, number>();
const listeners = new Set<() => void>();
let version = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

const bucket = <T,>(map: Map<string, T>, key: string, make: () => T): T => {
  if (!map.has(key)) map.set(key, make());
  return map.get(key)!;
};
const changed = () => { version += 1; listeners.forEach((tell) => tell()); };

export const subscribeToReading = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
export const readingVersion = () => version;
export const readingStatus = (language: string): Status => status.get(language) ?? 'idle';
export const isEnglish = (language: string) => !language || language.toLowerCase().split('-')[0] === 'en';

/** The translation if it is already here; asks for nothing. */
export const translationOf = (language: string, english: string): string | undefined => translated.get(language)?.get(english);

/** Notes that a page is showing this text, so it is fetched or translated shortly. */
export function wantTranslation(language: string, english: string) {
  const seen = bucket(asked, language, () => new Set());
  if (seen.has(english)) return;
  seen.add(english);
  bucket(queue, language, () => new Set()).add(english);
  timer ??= setTimeout(() => { timer = undefined; [...queue.keys()].forEach((lang) => void work(lang)); }, WAIT_FOR_PAGE_MS);
}

/** Asks again for everything that stayed in English. */
export function retryReading(language: string) {
  const done = translated.get(language);
  const left = [...(asked.get(language) ?? [])].filter((text) => !done?.has(text));
  asked.set(language, new Set([...(done?.keys() ?? [])]));
  status.set(language, 'idle');
  left.forEach((text) => wantTranslation(language, text));
  changed();
}

async function hashOf(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function batchesOf(texts: string[]): string[][] {
  const batches: string[][] = [];
  let size = 0;
  for (const text of texts) {
    const last = batches[batches.length - 1];
    if (!last || last.length >= BATCH_TEXTS || size + text.length > BATCH_CHARS) { batches.push([text]); size = text.length; }
    else { last.push(text); size += text.length; }
  }
  return batches;
}

async function lookUp(language: string, texts: string[]): Promise<string[]> {
  const known = bucket(translated, language, () => new Map());
  const byHash = new Map(await Promise.all(texts.map(async (text) => [await hashOf(text), text] as const)));
  const hashes = [...byHash.keys()];
  const pages = Array.from({ length: Math.ceil(hashes.length / LOOKUP_SIZE) }, (_, i) => hashes.slice(i * LOOKUP_SIZE, (i + 1) * LOOKUP_SIZE));
  await Promise.all(pages.map(async (page) => {
    const { data } = await supabase.from('reading_translations').select('source_hash, translation').eq('language', language).in('source_hash', page);
    for (const row of data ?? []) {
      const english = byHash.get(row.source_hash);
      if (english) known.set(english, row.translation);
    }
  }));
  return texts.filter((text) => !known.has(text));
}

async function translate(language: string, texts: string[]): Promise<boolean> {
  const { data, error } = await supabase.functions.invoke('translate-reading', { body: { language, texts } });
  const answers: unknown = (data as { translations?: unknown } | null)?.translations;
  if (error || !Array.isArray(answers)) return false;
  const known = bucket(translated, language, () => new Map());
  let complete = true;
  texts.forEach((text, i) => {
    if (typeof answers[i] === 'string' && answers[i]) known.set(text, answers[i]);
    else complete = false;
  });
  changed();
  return complete;
}

async function work(language: string) {
  const texts = [...(queue.get(language) ?? [])];
  queue.delete(language);
  if (!texts.length) return;
  running.set(language, (running.get(language) ?? 0) + 1);
  let result: Status = 'idle';
  try {
    const missing = await lookUp(language, texts);
    changed();
    if (missing.length) {
      const { data } = await supabase.auth.getSession();
      if (!data.session) result = 'signin';
      else {
        status.set(language, 'working');
        changed();
        const batches = batchesOf(missing);
        const next = async (): Promise<void> => {
          const batch = batches.shift();
          if (!batch) return;
          // One batch without an answer means the service is resting: stop asking.
          if (!await translate(language, batch)) { result = 'failed'; }
          if (batch.every((text) => !translationOf(language, text))) batches.length = 0;
          return next();
        };
        await Promise.all(Array.from({ length: AT_ONCE }, next));
      }
    }
  } catch {
    result = 'failed';
  }
  running.set(language, running.get(language)! - 1);
  if (result !== 'idle') status.set(language, result);
  else if (!running.get(language) && status.get(language) === 'working') status.set(language, 'idle');
  changed();
}

/** For tests. */
export function resetReading() {
  [translated, asked, queue, status, running].forEach((map) => map.clear());
  if (timer) clearTimeout(timer);
  timer = undefined;
}
