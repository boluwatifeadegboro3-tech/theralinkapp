/**
 * The full text of one Library read, fetched when it is opened.
 *
 * A read opened from its own address arrives with its text in the page (see
 * renderGuideHtml). Inside the app one small file is fetched. If that fails,
 * the complete Library is loaded instead: it is stored on the device for
 * offline use, so reads keep opening without a connection.
 */
import { useCallback, useEffect, useState } from 'react';
import type { LibraryGuide } from '@/config/libraryGuides';

export type GuideText = Pick<LibraryGuide, 'sections' | 'references' | 'faq' | 'talkPrompt'>;

const FETCH_TIMEOUT_MS = 8000;
const loaded = new Map<string, GuideText>();

const isGuideText = (value: unknown): value is GuideText =>
  Array.isArray((value as GuideText | null)?.sections) && Array.isArray((value as GuideText | null)?.references);

function readFromPage() {
  const el = typeof document === 'undefined' ? null : document.getElementById('guide-text');
  if (!el) return;
  try {
    const { id, ...text } = JSON.parse(el.textContent ?? '{}') as { id?: unknown };
    if (typeof id === 'string' && isGuideText(text)) loaded.set(id, text);
  } catch { /* fetched instead */ }
  el.remove();
}

/** Every read's full text, for searching inside them. */
export async function loadAllGuideText(): Promise<Map<string, GuideText>> {
  const { PUBLIC_GUIDES } = await import('./publicGuides');
  for (const guide of PUBLIC_GUIDES) loaded.set(guide.id, guide);
  return loaded;
}

async function fetchGuideText(id: string): Promise<GuideText | null> {
  // Development has no built files; it reads the source directly.
  if (import.meta.env.DEV) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(`/library-text/${encodeURIComponent(id)}.json`, { signal: controller.signal, cache: 'no-cache' });
    const value: unknown = response.ok ? await response.json() : null;
    return isGuideText(value) ? value : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadGuideText(id: string): Promise<GuideText> {
  const text = loaded.get(id) ?? await fetchGuideText(id) ?? (await loadAllGuideText()).get(id);
  if (!text) throw new Error(`No text for Library read: ${id}`);
  loaded.set(id, text);
  return text;
}

/** Text of the read being shown: null while it loads, with a way to try again if it cannot. */
export function useGuideText(id: string | undefined) {
  const [, redraw] = useState(0);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const text = id ? loaded.get(id) ?? null : null;

  useEffect(() => {
    if (!id || loaded.has(id)) return;
    let current = true;
    loadGuideText(id)
      .then(() => { if (current) redraw((n) => n + 1); })
      .catch(() => { if (current) setFailedId(id); });
    return () => { current = false; };
  }, [id, attempt]);

  const retry = useCallback(() => { setFailedId(null); setAttempt((n) => n + 1); }, []);
  return { text, failed: !text && failedId !== null && failedId === id, retry };
}

readFromPage();
