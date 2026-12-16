import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { keywordSearch, momentCatalog, resolveAiResults, smartMatch, type SearchItem } from '@/lib/smartSearch';

const PAUSE_MS = 900;
const AI_MIN_CHARS = 12;
const WATCHDOG_MS = 7000;

/**
 * Suggests existing Moments for what someone is typing: keyword matches at
 * once, then a meaning match after a short pause. Crisis words return
 * `crisis` and never reach the AI.
 */
export function useMomentFinder(text: string, limit = 3): { matches: SearchItem[]; crisis: boolean } {
  const { i18n } = useTranslation();
  const catalog = useMemo(() => momentCatalog(), []);
  const query = text.trim();
  const crisisNow = query.length > 2 && scanForCrisisLanguage(query).flagged;
  const keyword = useMemo(() => (query.length > 2 && !crisisNow ? keywordSearch(query, catalog, limit) : []), [query, crisisNow, catalog, limit]);
  const [ai, setAi] = useState<{ q: string; items: SearchItem[] | null; crisis?: boolean } | null>(null);

  useEffect(() => {
    if (query.length < AI_MIN_CHARS || crisisNow) return;
    const controller = new AbortController();
    const pause = setTimeout(() => {
      const watchdog = setTimeout(() => controller.abort(), WATCHDOG_MS);
      void smartMatch(query, catalog, { language: i18n.language, signal: controller.signal }).then((res) => {
        clearTimeout(watchdog);
        if (controller.signal.aborted || !res) return;
        if (!('data' in res)) setAi({ q: query, items: null, crisis: true });
        else setAi({ q: query, items: resolveAiResults(res.data, catalog, limit)?.map((r) => r.item) ?? null });
      });
    }, PAUSE_MS);
    return () => { clearTimeout(pause); controller.abort(); };
  }, [query, crisisNow, catalog, limit, i18n.language]);

  const current = ai?.q === query ? ai : null;
  return { matches: current?.items ?? keyword, crisis: crisisNow || current?.crisis === true };
}
