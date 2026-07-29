// generate-proactive-insights
// Nightly job. Reads wellbeing_dimensions with sufficient confidence and a
// worsening direction, then inserts a matching notice key into
// theralink_notices_surfaced so the dashboard "I've noticed something" card
// can render the observation with real, evidence-backed context.
//
// Guardrails: never fabricates observations — every insert is grounded in a
// real dimension row with signal_count >= 4 and confidence >= 0.3.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Map dimension -> canonical notice key that the client card knows how to render.
const NOTICE_KEY_FOR: Record<string, string> = {
  mood: "mood_declining",
  stress: "stress_rising",
  sleep: "sleep_worsening",
  anxiety: "anxiety_rising",
  overthinking: "overthinking_pattern",
  burnout: "burnout_signal",
};

async function runForUser(admin: any, userId: string): Promise<number> {
  const { data: dims } = await admin
    .from("wellbeing_dimensions")
    .select("dimension, direction, confidence, signal_count, last_updated_at")
    .eq("user_id", userId);

  const candidates = (dims ?? []).filter((d: any) =>
    d.direction === "worsening"
    && (d.confidence ?? 0) >= 0.3
    && (d.signal_count ?? 0) >= 4
    && NOTICE_KEY_FOR[d.dimension]
  );
  if (candidates.length === 0) return 0;

  // Dedupe: skip if the same notice_key was surfaced in the last 7 days.
  const iso7 = new Date(Date.now() - 7 * 864e5).toISOString();
  const { data: recent } = await admin
    .from("theralink_notices_surfaced")
    .select("notice_key")
    .eq("user_id", userId)
    .gte("surfaced_at", iso7);
  const recentSet = new Set((recent ?? []).map((r: any) => r.notice_key));

  const inserts = candidates
    .map((d: any) => NOTICE_KEY_FOR[d.dimension])
    .filter((k: string) => !recentSet.has(k))
    .map((notice_key: string) => ({ user_id: userId, notice_key }));

  if (inserts.length === 0) return 0;
  const { error } = await admin.from("theralink_notices_surfaced").insert(inserts);
  if (error) {
    console.warn("[generate-proactive-insights] insert failed for user", userId, error);
    return 0;
  }
  return inserts.length;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Both the single-user and bulk paths write proactive notices to
    // arbitrary user rows, so both require internal-caller auth
    // (CRON_SECRET header or service-role bearer). Prevents any signed-in
    // user from surfacing fabricated notices or forcing bulk scans.
    const cronSecret = Deno.env.get("CRON_SECRET");
    const providedCron = req.headers.get("x-cron-secret");
    const authHeader = req.headers.get("Authorization") ?? "";
    const isCron = !!cronSecret && providedCron === cronSecret;
    const isServiceRole = authHeader === `Bearer ${serviceKey}`;
    if (!isCron && !isServiceRole) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      serviceKey,
    );
    const body = await req.json().catch(() => ({} as any));


    if (body?.user_id) {
      const surfaced = await runForUser(admin, body.user_id);
      return new Response(JSON.stringify({ ok: true, surfaced }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cron path: iterate users with a dimension row updated in the last 3d.
    const iso3 = new Date(Date.now() - 3 * 864e5).toISOString();
    const { data: users } = await admin
      .from("wellbeing_dimensions")
      .select("user_id")
      .gte("last_updated_at", iso3);
    const unique = Array.from(new Set((users ?? []).map((r: any) => r.user_id).filter(Boolean)));

    let total = 0;
    for (const uid of unique) {
      try { total += await runForUser(admin, uid); }
      catch (e) { console.warn("[generate-proactive-insights] user failed", uid, e); }
    }
    return new Response(JSON.stringify({ processed: unique.length, surfaced: total }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[generate-proactive-insights] error", e);
    return new Response(JSON.stringify({ error: e?.message ?? "unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
