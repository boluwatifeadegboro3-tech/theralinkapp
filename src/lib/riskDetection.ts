// Shared crisis-language detection used by check-ins and therapist messaging.
// Kept intentionally simple and case-insensitive. False positives are acceptable
// — better to surface help once too often than to miss a real moment.
//
// This mirrors supabase/functions/_shared/risk-keywords.ts, the server-side
// source of truth (Deno _shared files aren't importable into the Vite client
// bundle, so this copy is kept in sync by hand — update both together).
// This is deterministic keyword matching ONLY, used for an immediate,
// no-round-trip client-side UI nudge (surfacing crisis-support resources
// more prominently); the actual risk_flags write that notifies a therapist
// happens server-side via the flag_checkin_risk RPC, never from this scan
// alone.

export const CRISIS_KEYWORDS: string[] = [
  'suicide', 'suicidal', 'kill myself', 'kill me', 'end my life', 'end it all',
  'end it', "can't go on", 'cannot go on', 'want to die', 'wanna die',
  'hurt myself', 'no reason to live', 'better off dead',
  'self-harm', 'self harm', 'selfharm', 'cut myself', 'overdose',
  'abusing me', 'he hits me', 'she hits me', 'beats me', 'beating me',
  'not safe at home', 'not safe right now', 'i am in danger', "i'm in danger",
  'threatened to kill', 'going to hurt me', 'he is here', 'she is here',
];

// Past-tense / historical phrasing that must NOT be treated as current danger
// — matches _shared/risk-keywords.ts's HISTORICAL_MARKERS.
const HISTORICAL_MARKERS: string[] = [
  'was raped', 'was assaulted', 'was abused', 'used to', 'years ago',
  'when i was a child', 'as a child', 'happened to me', 'survivor of',
  'in the past', 'growing up',
];

const ACUTE_OVERRIDE_KEYWORDS: string[] = [
  'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
  'hurt myself', 'overdose',
];

export interface RiskScanResult {
  flagged: boolean;
  terms: string[];
}

// The historical-marker check runs per sentence, not over the whole text:
// a past-tense disclosure ("I was abused as a child") must not suppress
// detection of an unrelated, present-tense danger phrase elsewhere in the
// same message ("...he hits me and I'm scared") — matches
// _shared/risk-keywords.ts's scanForCrisisLanguage.
export function scanForCrisisLanguage(text: string): RiskScanResult {
  if (!text) return { flagged: false, terms: [] };
  const lower = text.toLowerCase();

  const segments = lower.split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
  if (segments.length === 0) segments.push(lower);

  const hits = new Set<string>();
  for (const segment of segments) {
    const isHistorical = HISTORICAL_MARKERS.some((m) => segment.includes(m));
    const pool = isHistorical ? ACUTE_OVERRIDE_KEYWORDS : CRISIS_KEYWORDS;
    for (const k of pool) {
      if (segment.includes(k)) hits.add(k);
    }
  }
  return { flagged: hits.size > 0, terms: Array.from(hits) };
}
