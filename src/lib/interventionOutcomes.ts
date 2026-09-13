// Client helper for logging intervention_outcomes.
//
// Flow:
//  1. When a notice card is acted on, `markNoticeAnchor(key, dimension)` stashes
//     a lightweight anchor in sessionStorage with the current mood/stress baseline.
//  2. Within 48h, when the user completes a real intervention (reflection saved,
//     focus slot completed, tool session logged), `logInterventionOutcome(...)`
//     compares the freshest check-in to the anchor and inserts a row.
//
// All rows are grounded in real user data — never fabricated. If we can't
// establish a real before/after we log with nulls so re-ranking can still
// count usage without inventing efficacy numbers.

import { supabase } from "@/integrations/supabase/client";

const ANCHOR_KEY = "theralink:intervention_anchor";
const WINDOW_MS = 48 * 60 * 60 * 1000;

interface Anchor {
  notice_key: string;
  dimension: string | null;
  set_at: string;
}

export function markNoticeAnchor(noticeKey: string, dimension: string | null) {
  try {
    const anchor: Anchor = {
      notice_key: noticeKey,
      dimension,
      set_at: new Date().toISOString(),
    };
    sessionStorage.setItem(ANCHOR_KEY, JSON.stringify(anchor));
  } catch { /* storage unavailable — ignore */ }
}

function readAnchor(): Anchor | null {
  try {
    const raw = sessionStorage.getItem(ANCHOR_KEY);
    if (!raw) return null;
    const anchor = JSON.parse(raw) as Anchor;
    if (Date.now() - new Date(anchor.set_at).getTime() > WINDOW_MS) {
      sessionStorage.removeItem(ANCHOR_KEY);
      return null;
    }
    return anchor;
  } catch {
    return null;
  }
}

function scoreFor(dimension: string | null, checkin: any): number | null {
  if (!checkin) return null;
  const mood = typeof checkin.mood_int === "number" ? checkin.mood_int : null;
  const stress = typeof checkin.stress_int === "number" ? checkin.stress_int : null;
  const sleep = typeof checkin.sleep_quality_int === "number" ? checkin.sleep_quality_int : null;
  switch (dimension) {
    case "stress":
    case "anxiety":
    case "overthinking":
    case "burnout":
      return stress != null ? (10 - stress) * 10 : null;
    case "sleep":
      // sleep_quality_int is a 1-5 rating, not hours — map linearly onto 0-100.
      return sleep != null ? ((sleep - 1) / 4) * 100 : null;
    case "mood":
    case "emotional_regulation":
    case "self_esteem":
    case "confidence":
    case "motivation":
    case "energy":
    default:
      return mood != null ? mood * 10 : null;
  }
}

/**
 * Called after a user completes a real intervention. Reads the anchor (if any)
 * set from a recent notice CTA and logs an intervention_outcomes row.
 */
export async function logInterventionOutcome(interventionKey: string, userId: string) {
  const anchor = readAnchor();
  if (!anchor) return;

  const anchorTime = new Date(anchor.set_at).toISOString();

  const [beforeRes, afterRes] = await Promise.all([
    supabase
      .from("check_ins")
      .select("mood_int, stress_int, sleep_quality_int, created_at")
      .eq("user_id", userId)
      .lt("created_at", anchorTime)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("check_ins")
      .select("mood_int, stress_int, sleep_quality_int, created_at")
      .eq("user_id", userId)
      .gte("created_at", anchorTime)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const before = scoreFor(anchor.dimension, beforeRes.data);
  const after = scoreFor(anchor.dimension, afterRes.data);
  const delta = before != null && after != null ? after - before : null;

  await supabase.from("intervention_outcomes" as any).insert({
    user_id: userId,
    intervention_key: interventionKey,
    target_dimension: anchor.dimension,
    before_score: before,
    after_score: after,
    delta,
    source_notice_key: anchor.notice_key,
    at: new Date().toISOString(),
  });

  // Clear so we only log once per anchor.
  try { sessionStorage.removeItem(ANCHOR_KEY); } catch { /* noop */ }
}
