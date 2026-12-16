import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { smartMatch, type SearchKind } from '@/lib/smartSearch';

const PAUSE_MS = 1200;
const MIN_CHARS = 4;
const WATCHDOG_MS = 7000;
const MEMO_KEY = 'theralink:own-words-meaning';

type Memo = Record<string, number[]>;
const NONE: number[] = [];

/** Short hash, so the memo never holds what someone wrote. */
function hashWords(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function readMemo(): Memo {
  try { return JSON.parse(sessionStorage.getItem(MEMO_KEY) ?? '{}') as Memo; } catch { return {}; }
}
function writeMemo(memo: Memo) {
  try { sessionStorage.setItem(MEMO_KEY, JSON.stringify(memo)); } catch { /* storage unavailable: matching still works this visit */ }
}

/**
 * Matches a "Something else" answer to a Moment question's options by
 * meaning, when no option keyword appears in it. "My chest goes tight" can
 * then reorder steps exactly as if "My body" had been tapped. Results are
 * kept for this tab (keyed by Moment and a hash of the words, never the words), so returning from
 * Thera does not ask again. Any failure simply matches nothing.
 */
export function useOwnWordsMeaning(momentId: string, text: string, options: string[] | undefined, enabled: boolean): number[] {
  const { i18n } = useTranslation();
  const words = text.trim();
  const memoKey = `${momentId}|${hashWords(words.toLowerCase())}`;
  const [found, setFound] = useState<{ key: string; idx: number[] } | null>(() => {
    const hit = readMemo()[memoKey];
    return hit ? { key: memoKey, idx: hit } : null;
  });
  const usable = enabled && !!options?.length && words.length >= MIN_CHARS && !scanForCrisisLanguage(words).flagged;

  useEffect(() => {
    if (!usable || !options) return;
    const cached = readMemo()[memoKey];
    if (cached) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore a match already made this visit
      setFound({ key: memoKey, idx: cached });
      return;
    }
    const controller = new AbortController();
    const pause = setTimeout(() => {
      const watchdog = setTimeout(() => controller.abort(), WATCHDOG_MS);
      const items = options.map((o, i) => ({ key: `o:${i}`, kind: 'option' as unknown as SearchKind, title: o, about: '' }));
      void smartMatch(words, items, { mode: 'options', language: i18n.language, signal: controller.signal }).then((res) => {
        clearTimeout(watchdog);
        if (controller.signal.aborted || !res || !('data' in res)) return;
        const raw = (res.data as { results?: { key?: unknown }[] } | null)?.results;
        const idx = Array.isArray(raw)
          ? Array.from(new Set(raw.map((r) => (typeof r?.key === 'string' ? Number(r.key.replace(/^o:/, '')) : NaN))))
              .filter((n) => Number.isInteger(n) && n >= 0 && n < options.length)
              .slice(0, 2)
          : [];
        writeMemo({ ...readMemo(), [memoKey]: idx });
        setFound({ key: memoKey, idx });
      });
    }, PAUSE_MS);
    return () => { clearTimeout(pause); controller.abort(); };
  }, [usable, options, words, memoKey, i18n.language]);

  return usable && found?.key === memoKey ? found.idx : NONE;
}
