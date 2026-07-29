
import { verifyJwt } from "../_shared/auth.ts";// update-intelligence-profile
// Aggregates the last 30 days of user signals into user_intelligence_profile.
// Called on: check-in save, carrying update, focus completion, nightly cron.
//
// Idempotent: always upserts the whole profile row for the target user.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { writeDimensions } from "../_shared/wellbeing-dimensions.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ANXIETY_TAGS = new Set([
  "anxious", "anxiety", "worried", "worry", "nervous", "panic",
  "overwhelmed", "overwhelm", "racing", "rumination",
]);

interface CheckIn {
  mood_int: number | null;
  stress_int: number | null;
  sleep_hours: number | null;
  energy_int: number | null;
  feeling_tags: string[] | null;
  created_at: string;
}

function avg(nums: number[]): number | null {
  const filtered = nums.filter((n) => typeof n === "number" && !Number.isNaN(n));
  if (filtered.length === 0) return null;
  return Number((filtered.reduce((s, n) => s + n, 0) / filtered.length).toFixed(2));
}

function trend(recent: number | null, older: number | null, threshold = 0.5): "improving" | "declining" | "stable" {
  if (recent == null || older == null) return "stable";
  const diff = recent - older;
  if (Math.abs(diff) < threshold) return "stable";
  return diff > 0 ? "improving" : "declining";
}

function streakDays(dates: string[]): number {
  if (dates.length === 0) return 0;
  const set = new Set(dates.map((d) => d.slice(0, 10)));
  let count = 0;
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (set.has(key)) count++;
    else if (i > 0) break;
  }
  return count;
}

async function aggregate(supabase: any, userId: string) {
  const now = new Date();
  const iso30 = new Date(now.getTime() - 30 * 864e5).toISOString();
  const iso14 = new Date(now.getTime() - 14 * 864e5).toISOString();
  const iso7 = new Date(now.getTime() - 7 * 864e5).toISOString();
  const iso3 = new Date(now.getTime() - 3 * 864e5).toISOString();

  const [checkInsRes, profileRes, recsRes, skillRes] = await Promise.all([
    supabase
      .from("check_ins")
      .select("mood_int, stress_int, sleep_hours, energy_int, feeling_tags, created_at")
      .eq("user_id", userId)
      .gte("created_at", iso30)
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("life_experiences, custom_focus_areas")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("focus_recommendations")
      .select("category, status, created_at")
      .eq("user_id", userId)
      .gte("created_at", iso14),
    supabase
      .from("skill_practice_log")
      .select("skill_slug, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const checkIns = (checkInsRes.data ?? []) as CheckIn[];
  const recent7 = checkIns.filter((c) => c.created_at >= iso7);
  const older7 = checkIns.filter((c) => c.created_at < iso7 && c.created_at >= iso14);
  const recent3 = checkIns.filter((c) => c.created_at >= iso3);
  const older7Sleep = checkIns.filter((c) => c.created_at < iso3 && c.created_at >= iso7);

  const avgMood = avg(checkIns.map((c) => c.mood_int ?? NaN).filter((n) => !isNaN(n)));
  const avgStress = avg(checkIns.map((c) => c.stress_int ?? NaN).filter((n) => !isNaN(n)));
  const avgSleep = avg(checkIns.map((c) => c.sleep_hours ?? NaN).filter((n) => !isNaN(n)));
  const avgEnergy = avg(checkIns.map((c) => c.energy_int ?? NaN).filter((n) => !isNaN(n)));

  const moodRecent = avg(recent7.map((c) => c.mood_int ?? NaN).filter((n) => !isNaN(n)));
  const moodOlder = avg(older7.map((c) => c.mood_int ?? NaN).filter((n) => !isNaN(n)));
  const stressRecent = avg(recent7.map((c) => c.stress_int ?? NaN).filter((n) => !isNaN(n)));
  const stressOlder = avg(older7.map((c) => c.stress_int ?? NaN).filter((n) => !isNaN(n)));
  const sleepRecent = avg(recent3.map((c) => c.sleep_hours ?? NaN).filter((n) => !isNaN(n)));
  const sleepOlder = avg(older7Sleep.map((c) => c.sleep_hours ?? NaN).filter((n) => !isNaN(n)));

  const moodDelta = moodRecent != null && moodOlder != null ? Number((moodRecent - moodOlder).toFixed(2)) : null;
  const stressDelta = stressRecent != null && stressOlder != null ? Number((stressRecent - stressOlder).toFixed(2)) : null;
  const sleepDelta = sleepRecent != null && sleepOlder != null ? Number((sleepRecent - sleepOlder).toFixed(2)) : null;

  // Dominant tags
  const tagFreq = new Map<string, number>();
  for (const c of checkIns) {
    for (const t of c.feeling_tags ?? []) {
      const k = String(t).toLowerCase();
      tagFreq.set(k, (tagFreq.get(k) ?? 0) + 1);
    }
  }
  const dominantTags = [...tagFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }));

  // Focus completion rate + unused strategies
  const recs = (recsRes.data ?? []) as { category: string | null; status: string | null; created_at: string }[];
  const completed = recs.filter((r) => r.status === "completed").length;
  const total = recs.length;
  const completionRate = total > 0 ? Number((completed / total).toFixed(3)) : null;

  const categoryLastUsed = new Map<string, string>();
  for (const r of recs) {
    if (r.status === "completed" && r.category) {
      const prev = categoryLastUsed.get(r.category);
      if (!prev || r.created_at > prev) categoryLastUsed.set(r.category, r.created_at);
    }
  }
  const skills = (skillRes.data ?? []) as { skill_slug: string; created_at: string }[];
  const skillLastUsed = new Map<string, string>();
  for (const s of skills) {
    const prev = skillLastUsed.get(s.skill_slug);
    if (!prev || s.created_at > prev) skillLastUsed.set(s.skill_slug, s.created_at);
  }
  const cutoff10d = new Date(now.getTime() - 10 * 864e5).toISOString();
  const unused: { key: string; kind: string; last_used: string }[] = [];
  for (const [k, v] of categoryLastUsed) if (v < cutoff10d) unused.push({ key: k, kind: "category", last_used: v });
  for (const [k, v] of skillLastUsed) if (v < cutoff10d) unused.push({ key: k, kind: "skill", last_used: v });

  const dates = checkIns.map((c) => c.created_at);
  const streak = streakDays(dates);
  const lastCheckin = checkIns[0]?.created_at ?? null;

  const anxietyRecent7 = recent7.filter((c) =>
    (c.feeling_tags ?? []).some((t) => ANXIETY_TAGS.has(String(t).toLowerCase())),
  ).length;
  const anxietyOlder7 = older7.filter((c) =>
    (c.feeling_tags ?? []).some((t) => ANXIETY_TAGS.has(String(t).toLowerCase())),
  ).length;

  const profile = (profileRes.data ?? {}) as any;

  return {
    user_id: userId,
    mood_trend_14d: trend(moodRecent, moodOlder),
    stress_trend_14d: trend(stressRecent, stressOlder),
    sleep_trend_14d: trend(sleepRecent, sleepOlder),
    avg_mood_30d: avgMood,
    avg_stress_30d: avgStress,
    avg_sleep_30d: avgSleep,
    avg_energy_30d: avgEnergy,
    mood_delta_7v14: moodDelta,
    stress_delta_7v14: stressDelta,
    sleep_delta_3v7: sleepDelta,
    checkin_streak_days: streak,
    last_checkin_at: lastCheckin,
    checkin_count_30d: checkIns.length,
    dominant_tags_30d: dominantTags,
    focus_completion_rate_14d: completionRate,
    unused_strategies: unused.slice(0, 12),
    carrying_snapshot: profile.life_experiences ?? [],
    custom_focus_snapshot: profile.custom_focus_areas ?? [],
    signal_count: checkIns.length + recs.length + skills.length,
    last_rebuilt_at: new Date().toISOString(),
    // Legacy jsonb columns — keep quiet defaults so old readers don't break.
    anxiety_triggers: { recent7: anxietyRecent7, older7: anxietyOlder7 },
    updated_at: new Date().toISOString(),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, serviceKey);

    // Two callers: authenticated user (self only) OR internal cron with CRON_SECRET/service role.
    const body = await req.json().catch(() => ({} as any));
    const authHeader = req.headers.get("Authorization") ?? "";
    const cronSecret = Deno.env.get("CRON_SECRET");
    const providedCron = req.headers.get("x-cron-secret");
    const isCron = !!cronSecret && providedCron === cronSecret;
    const isServiceRole = authHeader === `Bearer ${serviceKey}`;
    const isInternal = isCron || isServiceRole;

    if (body?.all === true) {
      if (!isInternal) {
        return new Response(JSON.stringify({ error: "forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      // Nightly cron path — aggregate active users (those with a check-in in last 45d).
      const { data: activeUsers } = await admin
        .from("check_ins")
        .select("user_id")
        .gte("created_at", new Date(Date.now() - 45 * 864e5).toISOString());
      const unique = Array.from(new Set((activeUsers ?? []).map((r: any) => r.user_id).filter(Boolean)));
      let ok = 0;
      for (const uid of unique) {
        try {
          const row = await aggregate(admin, uid);
          const { error } = await admin.from("user_intelligence_profile").upsert(row, { onConflict: "user_id" });
          if (!error) ok++;
          await writeDimensions(admin, uid, row as any).catch((e) =>
            console.warn("[wellbeing-dimensions] failed for", uid, e),
          );
        } catch (e) {
          console.warn("[update-intelligence-profile] user failed", uid, e);
        }
      }
      return new Response(JSON.stringify({ processed: ok, total: unique.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Single-user path: internal callers may target any user_id. Regular
    // callers can ONLY aggregate their own profile — a client-supplied
    // user_id is ignored to prevent IDOR against other users' data.
    let targetUserId: string | null = null;
    if (isInternal && typeof body?.user_id === "string") {
      targetUserId = body.user_id;
    } else if (authHeader.startsWith("Bearer ")) {
      const { data: userData } = await verifyJwt(authHeader);
      if (userData?.user?.id) targetUserId = userData.user.id;
    }


    if (!targetUserId) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const row = await aggregate(admin, targetUserId);
    const { error } = await admin.from("user_intelligence_profile").upsert(row, { onConflict: "user_id" });
    if (error) throw error;
    await writeDimensions(admin, targetUserId, row as any).catch((e) =>
      console.warn("[wellbeing-dimensions] failed for", targetUserId, e),
    );

    return new Response(JSON.stringify({ ok: true, profile: row }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("[update-intelligence-profile] error", e);
    return new Response(JSON.stringify({ error: e?.message ?? "unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
