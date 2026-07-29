// evaluate-proactive-nudges
// Reads user_intelligence_profile for every active user and emits at most one
// proactive notification per user per day. Called by pg_cron 3× daily.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Rule =
  | "sleep_decline"
  | "anxiety_spike"
  | "unused_strategy"
  | "improvement"
  | "checkin_drift";

interface Profile {
  user_id: string;
  mood_trend_14d: string | null;
  sleep_delta_3v7: number | null;
  mood_delta_7v14: number | null;
  avg_mood_30d: number | null;
  checkin_streak_days: number;
  last_checkin_at: string | null;
  dominant_tags_30d: Array<{ tag: string; count: number }>;
  unused_strategies: Array<{ key: string; kind: string; last_used: string }>;
  anxiety_triggers?: { recent7?: number; older7?: number } | null;
}

interface NudgePayload {
  rule: Rule;
  title: string;
  body: string;
  route: string;
  reason: string;
}

function evaluate(p: Profile): NudgePayload | null {
  // 1. Sleep decline — 3d avg dropped ≥1.5h vs prior 7d
  if (p.sleep_delta_3v7 !== null && p.sleep_delta_3v7 <= -1.5) {
    return {
      rule: "sleep_decline",
      title: "Your sleep has felt lighter this week",
      body: "A short evening ritual can soften tonight.",
      route: "/ritual/evening",
      reason: `Sleep dropped ~${Math.abs(p.sleep_delta_3v7).toFixed(1)}h vs your prior week.`,
    };
  }

  // 2. Anxiety spike — anxiety-tag frequency doubled week-over-week
  const recent = p.anxiety_triggers?.recent7 ?? 0;
  const older = p.anxiety_triggers?.older7 ?? 0;
  if (recent >= 3 && older > 0 && recent >= older * 2) {
    return {
      rule: "anxiety_spike",
      title: "Anxiety's been louder this week",
      body: "A 2-minute grounding skill can take some edge off.",
      route: "/skills",
      reason: `Anxiety tags: ${recent} this week vs ${older} last week.`,
    };
  }

  // 3. Unused strategy in rough patch — mood <5 avg + unused strategy 10d+
  if (
    p.avg_mood_30d !== null &&
    p.avg_mood_30d < 5 &&
    p.unused_strategies.length > 0
  ) {
    const s = p.unused_strategies[0];
    return {
      rule: "unused_strategy",
      title: "That skill helped before — try it again?",
      body: `You haven't used ${s.key.replace(/_/g, " ")} in a while. Worth revisiting.`,
      route: s.kind === "skill" ? `/skills/${s.key}` : "/skills",
      reason: `Mood avg ${p.avg_mood_30d.toFixed(1)}, last used ${s.last_used.slice(0, 10)}.`,
    };
  }

  // 4. Reinforce improvement — mood up ≥1.5 over 7d
  if (
    p.mood_delta_7v14 !== null &&
    p.mood_delta_7v14 >= 1.5 &&
    p.mood_trend_14d === "improving"
  ) {
    return {
      rule: "improvement",
      title: "Something's shifted — mood is lifting",
      body: "Worth naming what's working. A short journal keeps the thread.",
      route: "/journal",
      reason: `Mood up ~${p.mood_delta_7v14.toFixed(1)} points over 7 days.`,
    };
  }

  // 5. Check-in drift — no check-in in 4+ days after 7+ day streak
  if (p.last_checkin_at && p.checkin_streak_days === 0) {
    const daysSince = Math.floor((Date.now() - new Date(p.last_checkin_at).getTime()) / 864e5);
    if (daysSince >= 4) {
      return {
        rule: "checkin_drift",
        title: "It's been a few days",
        body: "A 2-minute check-in keeps the thread going.",
        route: "/check-in",
        reason: `${daysSince} days since your last check-in.`,
      };
    }
  }

  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Only the internal scheduler (CRON_SECRET) or service-role callers may
    // trigger this all-user batch. Prevents signed-in users from spamming
    // every user with proactive notifications.
    const cronSecret = Deno.env.get("CRON_SECRET");
    const providedCron = req.headers.get("x-cron-secret");
    const authHeader = req.headers.get("Authorization") ?? "";
    const isCron = !!cronSecret && providedCron === cronSecret;
    const isServiceRole = authHeader === `Bearer ${service}`;
    if (!isCron && !isServiceRole) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(url, service);


    const today = new Date().toISOString().slice(0, 10);

    const { data: profiles } = await admin
      .from("user_intelligence_profile")
      .select("*")
      .gte("updated_at", new Date(Date.now() - 7 * 864e5).toISOString());

    let emitted = 0;
    for (const p of ((profiles as any[]) ?? []) as Profile[]) {
      // Hard cap: one proactive per user per day.
      const { data: existing } = await admin
        .from("notifications")
        .select("id")
        .eq("user_id", p.user_id)
        .eq("kind", "proactive")
        .gte("created_at", `${today}T00:00:00Z`)
        .limit(1);
      if (existing && existing.length > 0) continue;

      const nudge = evaluate(p);
      if (!nudge) continue;

      const { error } = await admin.from("notifications").insert({
        user_id: p.user_id,
        kind: "proactive",
        title: nudge.title,
        body: nudge.body,
        route: nudge.route,
        data: { rule: nudge.rule, reason: nudge.reason, generated_at: new Date().toISOString() },
      });
      if (!error) emitted++;
    }

    return new Response(JSON.stringify({ emitted, scanned: profiles?.length ?? 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[evaluate-proactive-nudges] error", e);
    return new Response(JSON.stringify({ error: e?.message ?? "unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
