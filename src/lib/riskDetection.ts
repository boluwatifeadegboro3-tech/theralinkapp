// Shared crisis-language detection used by check-ins and therapist messaging.
// Kept intentionally simple and case-insensitive. False positives are acceptable
// — better to surface help once too often than to miss a real moment.

export const CRISIS_KEYWORDS: string[] = [
  'self-harm',
  'self harm',
  'selfharm',
  'suicide',
  'suicidal',
  'kill myself',
  'kill me',
  'end my life',
  'end it all',
  "end it",
  "can't go on",
  'cannot go on',
  'want to die',
  'wanna die',
  'hurt myself',
  'no reason to live',
  'better off dead',
];

export interface RiskScanResult {
  flagged: boolean;
  terms: string[];
}

export function scanForCrisisLanguage(text: string): RiskScanResult {
  if (!text) return { flagged: false, terms: [] };
  const lower = text.toLowerCase();
  const hits = CRISIS_KEYWORDS.filter((kw) => lower.includes(kw));
  return { flagged: hits.length > 0, terms: hits };
}
