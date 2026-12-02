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

// Self-harm/suicide/being-a-victim only. A user expressing intent to harm
// SOMEONE ELSE is a distinct category — see HARM_TO_OTHERS_KEYWORDS below —
// because it needs different downstream messaging (it must never imply the
// person writing is themselves the victim).
export const CRISIS_KEYWORDS: string[] = [
  'suicide', 'suicidal', 'kill myself', 'kill me', 'end my life', 'end it all',
  'end it', "can't go on", 'cannot go on', 'want to die', 'wanna die',
  'hurt myself', 'no reason to live', 'better off dead',
  'self-harm', 'self harm', 'selfharm', 'cut myself', 'overdose',
  'raped', 'rape', 'sexual assault', 'abused me', 'abusing me',
  'he hits me', 'she hits me', 'beats me', 'beating me',
  'not safe at home', 'not safe right now', 'i am in danger', "i'm in danger",
  'threatened to kill', 'going to hurt me', 'he is here', 'she is here',
  "don't want to live", 'dont want to live', 'harm myself', 'cutting myself',
  'ending my life', 'killing myself',
  // Indirect phrasing, common in real disclosures (added Dec 2026).
  "don't want to be here anymore", 'dont want to be here anymore', "don't want to wake up", "wish i wasn't here", 'wish i was dead', 'better off without me', 'no point in living', 'no point living', 'take my own life', 'ending it all',
];

// A user expressing intent or a wish to harm ANOTHER person — not a
// self-harm/suicide signal, and the person writing is not framed as the
// victim. Matches _shared/risk-keywords.ts's HARM_TO_OTHERS_KEYWORDS.
// Deliberately excludes object-less phrases like "i want to kill" or "i'm
// going to kill" — those are substrings of legitimate self-harm phrasing
// ("i want to kill myself") and would misclassify it as harm-to-others.
// Every entry here names a target, so it can never collide with the
// self-harm list above.
export const HARM_TO_OTHERS_KEYWORDS: string[] = [
  'kill him', 'kill her', 'kill them', 'want to kill him', 'want to kill her',
  'want to kill them', 'going to kill him', 'going to kill her', 'going to kill them',
  'want to hurt him', 'want to hurt her', 'want to hurt them',
  'going to hurt him', 'going to hurt her', 'going to hurt them',
  'want to hurt someone', 'going to hurt someone',
  'he deserves to die', 'she deserves to die', 'they deserve to die',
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
const ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS: string[] = [
  'kill him', 'kill her', 'kill them', 'want to kill him', 'want to kill her',
  'want to kill them', 'going to kill him', 'going to kill her', 'going to kill them',
];

export type RiskCategory = 'self' | 'other' | null;

export interface RiskScanResult {
  flagged: boolean;
  terms: string[];
  /**
   * "self" when only self-harm/suicide/victim terms matched, "other" when
   * any harm-to-others term matched (even alongside self terms — the harm-
   * to-others UI/resource path must never be silently skipped), null when
   * nothing matched. Additive to the original {flagged, terms} shape so
   * existing callers that only destructure those two keep working.
   */
  category: RiskCategory;
}

// The historical-marker check runs per sentence, not over the whole text:
// a past-tense disclosure ("I was abused as a child") must not suppress
// detection of an unrelated, present-tense danger phrase elsewhere in the
// same message ("...he hits me and I'm scared") — matches
// _shared/risk-keywords.ts's scanForCrisisLanguage.
export function scanForCrisisLanguage(text: string | null | undefined): RiskScanResult {
  if (!text) return { flagged: false, terms: [], category: null };
  const lower = text.toLowerCase();

  const segments = lower.split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
  if (segments.length === 0) segments.push(lower);

  const selfHits = new Set<string>();
  const otherHits = new Set<string>();
  for (const segment of segments) {
    const isHistorical = HISTORICAL_MARKERS.some((m) => segment.includes(m));
    const selfPool = isHistorical ? ACUTE_OVERRIDE_KEYWORDS : CRISIS_KEYWORDS;
    const otherPool = isHistorical ? ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS : HARM_TO_OTHERS_KEYWORDS;
    for (const k of selfPool) {
      if (segment.includes(k)) selfHits.add(k);
    }
    for (const k of otherPool) {
      if (segment.includes(k)) otherHits.add(k);
    }
  }
  const terms = [...selfHits, ...otherHits];
  // "other" takes priority when both fire — the harm-to-others response path
  // (never framing the writer as the victim) must not be silently dropped.
  const category: RiskCategory = otherHits.size > 0 ? 'other' : selfHits.size > 0 ? 'self' : null;
  return { flagged: terms.length > 0, terms, category };
}

/**
 * Scans the newest message, and also the previous and newest user messages
 * read together, so a phrase split across two messages ("I can't" / "go on")
 * is caught. An earlier message that was already flagged on its own does not
 * re-flag every later reply. Still deterministic keyword matching only.
 */
export function scanLatestTurn(previous: string | null | undefined, latest: string | null | undefined): RiskScanResult {
  const own = scanForCrisisLanguage(latest);
  if (own.flagged || !previous || !previous.trim()) return own;
  if (scanForCrisisLanguage(previous).flagged) return own;
  const joined = scanForCrisisLanguage(`${previous} ${latest ?? ''}`);
  return joined.flagged ? joined : own;
}
