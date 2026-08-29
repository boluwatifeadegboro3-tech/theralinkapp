import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAiConsent } from "../_shared/ai-consent.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { writeDimensions } from "../_shared/wellbeing-dimensions.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ANXIETY_TAGS = new Set([
  "anxious", "anxiety", "worried", "worry", "nervous", "panic",
  "overwhelmed", "overwhelm", "racing", "rumination",
]);

const SLEEP_TAGS = new Set(["tired", "exhausted", "insomnia", "sleep", "restless", "nightmare"]);
const SOCIAL_TAGS = new Set(["lonely", "isolated", "disconnected", "alone", "avoiding people"]);
const RUMINATION_TAGS = new Set(["rumination", "overthinking", "racing", "stuck", "replay"]);
const BURNOUT_TAGS = new Set(["burnt out", "burnout", "exhausted", "drained", "overload"]);

interface CheckIn {
  id?: string;
  mood_int: number | null;
  stress_int: number | null;
  sleep_hours: number | null;
  energy_int: number | null;
  feeling_tags: string[] | null;
  created_at: string;
}

interface Reflection {
  id?: string;
  created_at: string;
}

interface ToolEntry {
  id?: string;
  tool_type: string;
  created_at: string;
}

interface Insight {
  id: string;
  type: "pattern" | "resilience" | "risk" | "recommendation";
  summary: string;
  detail?: string;
  route: string;
  dismissible: boolean;
  generated_at: string;
  confidence: number;
  source: string[];
}

interface PredictiveFlags {
  risk_of_dip: boolean;
  risk_reason: string | null;
  helpful_tools: string[];
  helpful_before_routes: string[];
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

function tagMatches(tags: string[], set: Set<string>): number {
  return tags.filter((t) => set.has(String(t).toLowerCase())).length;
}

function tagHas(tags: string[], set: Set<string>): boolean {
  return tags.some((t) => set.has(String(t).toLowerCase()));
}

function toDateKey(iso: string): string {
  return iso.slice(0, 10);
}

function generateInsightId(type: string, seed: string): string {
  return `${type}_${new Date().toISOString().slice(0, 10)}_${seed}`;
}

function computePredictiveFlags(
  checkIns: CheckIn[],
  tools: ToolEntry[],
): PredictiveFlags {
  const flags: PredictiveFlags = {
    risk_of_dip: false,
    risk_reason: null,
    helpful_tools: [],
    helpful_before_routes: [],
  };

  const last5 = checkIns.slice(0, 5);
  const moods = last5.map((c) => c.mood_int).filter((n): n is number => typeof n === "number");
  const stresses = last5.map((c) => c.stress_int).filter((n): n is number => typeof n === "number");

  // Risk of dip: declining mood or rising stress over last 3-5 entries, or low recent average.
  if (moods.length >= 3) {
    const first = avg(moods.slice(0, Math.ceil(moods.length / 2)));
    const second = avg(moods.slice(Math.floor(moods.length / 2)));
    if (first != null && second != null && first - second >= 0.8) {
      flags.risk_of_dip = true;
      flags.risk_reason = "Your mood has been dropping over the last few check-ins.";
    } else if (second !== null && second <= 4) {
      flags.risk_of_dip = true;
      flags.risk_reason = "Your recent mood scores are low.";
    }
  }

  if (!flags.risk_of_dip && stresses.length >= 3) {
    const first = avg(stresses.slice(0, Math.ceil(stresses.length / 2)));
    const second = avg(stresses.slice(Math.floor(stresses.length / 2)));
    if (first != null && second != null && second - first >= 0.8) {
      flags.risk_of_dip = true;
      flags.risk_reason = "Your stress has been rising over the last few check-ins.";
    }
  }

  // Missing check-ins: if nothing in the last 3 days and they used to check in, flag a dip risk (disengagement).
  if (checkIns.length >= 3) {
    const lastCheckIn = checkIns[0]?.created_at;
    if (lastCheckIn) {
      const daysSince = (Date.now() - new Date(lastCheckIn).getTime()) / 86400000;
      if (daysSince >= 3) {
        flags.risk_of_dip = true;
        flags.risk_reason = "You haven't checked in for a few days; that's often when patterns slip.";
      }
    }
  }

  // What helped before: tools used within 24h before a mood improvement of 1+ point.
  if (checkIns.length >= 5 && tools.length >= 3) {
    const checkInDays = new Map<string, number>();
    for (const c of checkIns) {
      checkInDays.set(toDateKey(c.created_at), c.mood_int ?? 0);
    }

    const toolEffect: Record<string, { count: number; improvements: number }> = {};
    for (const t of tools) {
      const toolDay = toDateKey(t.created_at);
      const nextDayMood = checkInDays.get(
        new Date(new Date(t.created_at).getTime() + 86400000).toISOString().slice(0, 10),
      );
      const sameDayMood = checkInDays.get(toolDay);
      const prevDayMood = checkInDays.get(
        new Date(new Date(t.created_at).getTime() - 86400000).toISOString().slice(0, 10),
      );

      const before = prevDayMood ?? sameDayMood;
      const after = nextDayMood ?? sameDayMood;
      if (before != null && after != null && after >= before + 0.5) {
        toolEffect[t.tool_type] = toolEffect[t.tool_type] || { count: 0, improvements: 0 };
        toolEffect[t.tool_type].count++;
        toolEffect[t.tool_type].improvements++;
      }
    }

    flags.helpful_tools = Object.entries(toolEffect)
      .filter(([, v]) => v.improvements >= 2)
      .sort((a, b) => b[1].improvements - a[1].improvements)
      .slice(0, 4)
      .map(([k]) => k);

    // Map common tool types to routes.
    const routeMap: Record<string, string> = {
      breathing: "/emergency-calm?start=breathing",
      ground: "/emergency-calm?start=grounding",
      grounding: "/emergency-calm?start=grounding",
      body_scan: "/emergency-calm?start=body-scan",
      journal: "/journal",
      reflection: "/journal",
      thought_challenge: "/therapeutic-tools",
      ritual: "/ritual/evening",
    };
    flags.helpful_before_routes = flags.helpful_tools
      .map((t) => routeMap[t] || "/therapeutic-tools")
      .filter(Boolean);
  }

  return flags;
}

function computeInsights(
  checkIns: CheckIn[],
  reflections: Reflection[],
  tools: ToolEntry[],
  recs: { category: string | null; status: string | null; created_at: string }[],
  profile: any,
  existingInsights: Insight[],
  dismissedIds: string[],
): Insight[] {
  const now = new Date().toISOString();
  const insights: Insight[] = [];

  const recent7 = checkIns.filter((c) => c.created_at >= new Date(Date.now() - 7 * 86400000).toISOString());
  const recent14 = checkIns.filter((c) => c.created_at >= new Date(Date.now() - 14 * 86400000).toISOString());
  const older14 = checkIns.filter(
    (c) => c.created_at < new Date(Date.now() - 14 * 86400000).toISOString() &&
      c.created_at >= new Date(Date.now() - 30 * 86400000).toISOString(),
  );

  const moodRecent = avg(recent7.map((c) => c.mood_int ?? NaN).filter((n) => !isNaN(n)));
  const moodOlder = avg(older14.map((c) => c.mood_int ?? NaN).filter((n) => !isNaN(n)));
  const stressRecent = avg(recent7.map((c) => c.stress_int ?? NaN).filter((n) => !isNaN(n)));
  const stressOlder = avg(older14.map((c) => c.stress_int ?? NaN).filter((n) => !isNaN(n)));

  const moodT = trend(moodRecent, moodOlder, 0.4);
  const stressT = trend(stressRecent, stressOlder, 0.4);

  // Pattern: declining mood
  if (moodT === "declining" && recent7.length >= 2) {
    insights.push({
      id: generateInsightId("risk", "mood_declining"),
      type: "risk",
      summary: "Your mood has been dipping over the past week.",
      detail: `Your average mood in the last week was ${moodRecent?.toFixed(1)} out of 10, down from ${moodOlder?.toFixed(1)} earlier this month. A small check-in can help you see what's underneath it.`,
      route: "/check-in",
      dismissible: true,
      generated_at: now,
      confidence: 0.85,
      source: ["check_ins:mood_7d", "check_ins:mood_14d_30d"],
    });
  }

  // Pattern: rising stress
  if (stressT === "declining" && recent7.length >= 2) {
    insights.push({
      id: generateInsightId("risk", "stress_rising"),
      type: "risk",
      summary: "Your stress has been rising over the past week.",
      detail: `Your average stress in the last week was ${stressRecent?.toFixed(1)} out of 10, up from ${stressOlder?.toFixed(1)} earlier this month. A quick reset might take the edge off.`,
      route: "/emergency-calm?start=grounding",
      dismissible: true,
      generated_at: now,
      confidence: 0.85,
      source: ["check_ins:stress_7d", "check_ins:stress_14d_30d"],
    });
  }

  // Missing check-ins
  if (checkIns.length >= 5) {
    const last = checkIns[0]?.created_at;
    if (last) {
      const days = (Date.now() - new Date(last).getTime()) / 86400000;
      if (days >= 3 && days < 14) {
        insights.push({
          id: generateInsightId("pattern", "missed_checkins"),
          type: "pattern",
          summary: "You haven't checked in for a few days.",
          detail: "Even a 30-second check-in keeps the thread going and makes patterns visible.",
          route: "/check-in",
          dismissible: true,
          generated_at: now,
          confidence: 0.95,
          source: ["check_ins:last_created_at"],
        });
      }
    }
  }

  // Behavioral clusters from tags
  const recentTags = recent7.flatMap((c) => c.feeling_tags ?? []);
  const recentTagCounts = new Map<string, number>();
  for (const t of recentTags) {
    const k = String(t).toLowerCase();
    recentTagCounts.set(k, (recentTagCounts.get(k) || 0) + 1);
  }

  if (recentTagCounts.size > 0) {
    const topTag = [...recentTagCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topTag && ANXIETY_TAGS.has(topTag[0]) && topTag[1] >= 2) {
      insights.push({
        id: generateInsightId("pattern", "anxiety_cluster"),
        type: "pattern",
        summary: "Anxiety has been showing up in your check-ins lately.",
        detail: "You've used anxiety-related words more than once this week. A grounding skill or a short chat with Thera can help name it.",
        route: "/emergency-calm?start=grounding",
        dismissible: true,
        generated_at: now,
        confidence: 0.75,
        source: ["check_ins:feeling_tags"],
      });
    }
    if (topTag && SLEEP_TAGS.has(topTag[0]) && topTag[1] >= 2) {
      insights.push({
        id: generateInsightId("pattern", "sleep_cluster"),
        type: "pattern",
        summary: "Sleep has been on your mind this week.",
        detail: "Your words suggest rest is harder right now. The evening ritual is built for nights like this.",
        route: "/ritual/evening",
        dismissible: true,
        generated_at: now,
        confidence: 0.75,
        source: ["check_ins:feeling_tags"],
      });
    }
    if (topTag && SOCIAL_TAGS.has(topTag[0]) && topTag[1] >= 2) {
      insights.push({
        id: generateInsightId("pattern", "social_cluster"),
        type: "pattern",
        summary: "Connection feels further away right now.",
        detail: "Loneliness has come up more than once this week. Writing it down can be a first step back toward people.",
        route: "/journal",
        dismissible: true,
        generated_at: now,
        confidence: 0.75,
        source: ["check_ins:feeling_tags"],
      });
    }
  }

  // Resilience: reflection streak
  const reflectionDays = new Set(reflections.map((r) => toDateKey(r.created_at)));
  if (reflectionDays.size >= 3) {
    insights.push({
      id: generateInsightId("resilience", "reflection_streak"),
      type: "resilience",
      summary: "You're putting things into words more often.",
      detail: "Writing reflections is linked to better clarity. Keep going — even a sentence counts.",
      route: "/journal",
      dismissible: true,
      generated_at: now,
      confidence: 0.7,
      source: ["reflections:count"],
    });
  }

  // Resilience: tool use
  if (tools.length >= 3) {
    const toolCounts = new Map<string, number>();
    for (const t of tools) {
      toolCounts.set(t.tool_type, (toolCounts.get(t.tool_type) || 0) + 1);
    }
    const topTool = [...toolCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topTool) {
      insights.push({
        id: generateInsightId("resilience", "tool_use"),
        type: "resilience",
        summary: "You keep reaching for tools when things get hard.",
        detail: `That's a real skill. ${topTool[0].replace(/_/g, " ")} has helped you most often.`,
        route: "/therapeutic-tools",
        dismissible: true,
        generated_at: now,
        confidence: 0.7,
        source: ["user_tool_entries:tool_type"],
      });
    }
  }

  // Resilience: check-in streak
  const streak = streakDays(checkIns.map((c) => c.created_at));
  if (streak >= 3) {
    insights.push({
      id: generateInsightId("resilience", "checkin_streak"),
      type: "resilience",
      summary: `You've checked in ${streak} days in a row.`,
      detail: "Consistency is what turns moments into momentum. That's worth noticing.",
      route: "/check-in",
      dismissible: true,
      generated_at: now,
      confidence: 0.9,
      source: ["check_ins:streak"],
    });
  }

  // Recommendation: unused strategy that used to help
  const completed = recs.filter((r) => r.status === "completed");
  const completedCategories = new Set(completed.map((r) => r.category).filter(Boolean));
  const allCategories = new Set(recs.map((r) => r.category).filter(Boolean));
  const unusedCategory = [...allCategories].find((c) => !completedCategories.has(c));
  if (unusedCategory && recs.length >= 4) {
    insights.push({
      id: generateInsightId("recommendation", "unused_strategy"),
      type: "recommendation",
      summary: "There's a strategy you haven't finished yet.",
      detail: `You started "${unusedCategory.replace(/_/g, " ")}" but haven't completed it. Returning to it might be easier than starting something new.`,
      route: "/tools",
      dismissible: true,
      generated_at: now,
      confidence: 0.6,
      source: ["focus_recommendations:status"],
    });
  }

  // Recommendation: journal when carrying heavy things
  const carrying = (profile?.life_experiences ?? []) as string[];
  if (carrying.length > 0 && reflectionDays.size < 2 && recent14.length >= 2) {
    insights.push({
      id: generateInsightId("recommendation", "journal_carrying"),
      type: "recommendation",
      summary: "A sentence about what you're carrying can lighten it.",
      detail: "You've told Theralink what's on your mind, but you haven't written about it yet. One line is enough.",
      route: "/journal",
      dismissible: true,
      generated_at: now,
      confidence: 0.65,
      source: ["profiles:life_experiences", "reflections:count"],
    });
  }

  // Filter out insights dismissed or completed in the last 24 hours.
  // Entries are stored as "<id>::<iso>"; legacy plain ids stay suppressed.
  const DAY_MS = 24 * 60 * 60 * 1000;
  const suppressed = (id: string) =>
    dismissedIds.some((entry) => {
      const [entryId, iso] = String(entry).split("::");
      if (entryId !== id) return false;
      if (!iso) return true;
      return Date.now() - new Date(iso).getTime() < DAY_MS;
    });
  return insights.filter((i) => !suppressed(i.id));
}

async function aggregate(supabase: any, userId: string, existing: any) {
  const now = new Date();
  const iso30 = new Date(now.getTime() - 30 * 864e5).toISOString();
  const iso14 = new Date(now.getTime() - 14 * 864e5).toISOString();
  const iso7 = new Date(now.getTime() - 7 * 864e5).toISOString();
  const iso3 = new Date(now.getTime() - 3 * 864e5).toISOString();

  const [checkInsRes, profileRes, recsRes, skillRes, reflectionsRes, toolsRes] = await Promise.all([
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
    supabase
      .from("reflections")
      .select("created_at")
      .eq("user_id", userId)
      .gte("created_at", iso30)
      .order("created_at", { ascending: false }),
    supabase
      .from("user_tool_entries")
      .select("tool_type, created_at")
      .eq("user_id", userId)
      .gte("created_at", iso30)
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
  const reflections = (reflectionsRes.data ?? []) as Reflection[];
  const tools = (toolsRes.data ?? []) as ToolEntry[];

  const existingInsights = (existing?.recent_insights ?? []) as Insight[];
  const dismissedIds = (existing?.dismissed_insight_ids ?? []) as string[];
  const insights = computeInsights(checkIns, reflections, tools, recs, profile, existingInsights, dismissedIds);

  const predictiveFlags = computePredictiveFlags(checkIns, tools);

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
    signal_count: checkIns.length + recs.length + skills.length + reflections.length + tools.length,
    last_rebuilt_at: new Date().toISOString(),
    anxiety_triggers: { recent7: anxietyRecent7, older7: anxietyOlder7 },
    recent_insights: insights,
    dismissed_insight_ids: dismissedIds,
    predictive_flags: predictiveFlags,
    updated_at: new Date().toISOString(),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, serviceKey);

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
      const { data: activeUsers } = await admin
        .from("check_ins")
        .select("user_id")
        .gte("created_at", new Date(Date.now() - 45 * 864e5).toISOString());
      const unique = Array.from(new Set((activeUsers ?? []).map((r: any) => r.user_id).filter(Boolean)));
      let ok = 0;
      for (const uid of unique) {
        try {
          const existing = await admin
            .from("user_intelligence_profile")
            .select("recent_insights, dismissed_insight_ids")
            .eq("user_id", uid)
            .maybeSingle();
          const row = await aggregate(admin, uid, existing.data ?? {});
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

    let targetUserId: string | null = null;
    if (isInternal && typeof body?.user_id === "string") {
      targetUserId = body.user_id;
    } else if (authHeader.startsWith("Bearer ")) {
      const { data: userData } = await verifyJwt(authHeader);
      if (userData?.user?.id) targetUserId = userData.user.id;
      if (targetUserId) {
        const intelDenied = await requireAiConsent(admin, targetUserId, "personalization", corsHeaders);
        if (intelDenied) return intelDenied;
      }
    }

    if (!targetUserId) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const existing = await admin
      .from("user_intelligence_profile")
      .select("recent_insights, dismissed_insight_ids")
      .eq("user_id", targetUserId)
      .maybeSingle();

    const row = await aggregate(admin, targetUserId, existing.data ?? {});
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
