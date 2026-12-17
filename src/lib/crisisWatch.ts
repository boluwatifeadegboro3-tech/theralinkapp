import { scanForCrisisLanguage } from '@/lib/riskDetection';

/**
 * One crisis check for every place people write. Call `noticeWriting` with
 * whatever was just saved (a string or the whole insert payload); if it holds
 * crisis words not seen before in this tab, the app-wide CrisisWatchDialog
 * opens with human help. It only points to people: it never blocks a save,
 * never diagnoses and never sends anything anywhere.
 */
export const CRISIS_WORDS_EVENT = 'theralink:crisis-words';

const seen = new Set<string>();

function collectText(value: unknown, out: string[], depth = 0): void {
  if (depth > 5 || value == null) return;
  if (typeof value === 'string') { out.push(value); return; }
  if (Array.isArray(value)) { value.forEach((v) => collectText(v, out, depth + 1)); return; }
  if (typeof value === 'object') Object.values(value as Record<string, unknown>).forEach((v) => collectText(v, out, depth + 1));
}

export function noticeWriting(value: unknown): boolean {
  const parts: string[] = [];
  collectText(value, parts);
  const text = parts.join('\n');
  if (!text.trim()) return false;
  const { flagged, terms } = scanForCrisisLanguage(text);
  if (!flagged) return false;
  const fresh = terms.filter((x) => !seen.has(x));
  terms.forEach((x) => seen.add(x));
  if (fresh.length === 0) return true;
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(CRISIS_WORDS_EVENT));
  return true;
}

/** Test helper. */
export function resetCrisisWatch(): void { seen.clear(); }
