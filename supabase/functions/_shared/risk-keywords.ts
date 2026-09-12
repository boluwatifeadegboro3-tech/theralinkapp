// Consolidated crisis-language detection, shared by every server-side caller
// that needs it (generate-focus-plan, and now check-in risk scanning).
// Previously this list existed in two separate, slightly different copies —
// src/lib/riskDetection.ts (client) and this file's contents inlined
// directly in generate-focus-plan/index.ts (server) — which could silently
// drift apart. This is now the source of truth for the server side;
// src/lib/riskDetection.ts mirrors it for client-side pre-checks and should
// be kept in sync by hand (Deno _shared files aren't importable into the
// Vite client bundle).
//
// Kept intentionally simple and case-insensitive. False positives are
// acceptable — better to surface help once too often than to miss a real
// moment. This is deterministic keyword matching ONLY: it must never be
// replaced with or gated behind an AI judgment call. An AI model must never
// independently decide whether someone is safe or unsafe.

// Past-tense disclosures ("I was abused", "I was raped years ago") describe
// something the person is carrying, not an emergency, and must never on
// their own produce "get somewhere safe" style steps.
export const RISK_KEYWORDS: string[] = [
  "suicide", "suicidal", "kill myself", "kill me", "end my life", "end it all",
  "end it", "can't go on", "cannot go on", "want to die", "wanna die",
  "hurt myself", "no reason to live", "better off dead",
  "self-harm", "self harm", "selfharm", "cut myself", "overdose",
  "abusing me", "he hits me", "she hits me", "beats me", "beating me",
  "not safe at home", "not safe right now", "i am in danger", "i'm in danger",
  "threatened to kill", "going to hurt me", "he is here", "she is here",
];

// Past-tense / historical phrasing that must NOT be treated as current danger.
export const HISTORICAL_MARKERS: string[] = [
  "was raped", "was assaulted", "was abused", "used to", "years ago",
  "when i was a child", "as a child", "happened to me", "survivor of",
  "in the past", "growing up",
];

// Only these terms can still re-escalate a historically-framed disclosure —
// genuine active self-harm/suicide intent, never the broader danger list
// (e.g. "he hits me" said about the past shouldn't itself count as current).
const ACUTE_OVERRIDE_KEYWORDS: string[] = [
  "suicide", "suicidal", "kill myself", "end my life", "want to die",
  "hurt myself", "overdose",
];

export interface RiskScanResult {
  flagged: boolean;
  terms: string[];
}

/**
 * Deterministic keyword scan with historical-context awareness. Returns
 * every matched term (for audit trail / risk_flags.reason), not just a
 * boolean, so callers can log what triggered the flag.
 *
 * The historical-marker check runs per sentence, not over the whole text:
 * a past-tense disclosure ("I was abused as a child") must not suppress
 * detection of an unrelated, present-tense danger phrase elsewhere in the
 * same message ("...he hits me and I'm scared").
 */
export function scanForCrisisLanguage(text: string | null | undefined): RiskScanResult {
  const lower = (text || "").toLowerCase();
  if (!lower.trim()) return { flagged: false, terms: [] };

  const segments = lower.split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
  if (segments.length === 0) segments.push(lower);

  const hits = new Set<string>();
  for (const segment of segments) {
    const isHistorical = HISTORICAL_MARKERS.some((m) => segment.includes(m));
    const pool = isHistorical ? ACUTE_OVERRIDE_KEYWORDS : RISK_KEYWORDS;
    for (const k of pool) {
      if (segment.includes(k)) hits.add(k);
    }
  }
  return { flagged: hits.size > 0, terms: Array.from(hits) };
}

/** Convenience boolean form, matching generate-focus-plan's existing call shape. */
export function keywordRisk(text: string): boolean {
  return scanForCrisisLanguage(text).flagged;
}
