// Shared user-context builder (client mirror).
//
// Canonical "who this user is right now" payload consumed by every AI/insight
// surface (Thera chat seed, InsightReflection, weekly recap, therapist digest,
// proactive notice generator). Reads only tables the RLS lets the user see.
//
// The server mirror lives at `supabase/functions/_shared/user-context.ts` and
// returns the same shape so a payload built here can be forwarded to an edge
// function unchanged.

import type { SupabaseClient } from "@supabase/supabase-js";

export interface MoodPoint {
  at: string;
  mood: number | null;
  stress: number | null;
  sleep: number | null;
  energy: number | null;
  tags: string[];
}

export interface MemoryFact {
  key: string;
  value: string;
  category: string | null;
  confidence: number | null;
}

export interface JournalTheme {
  id: string;
  title: string | null;
  at: string;
  source: string | null;
}

export interface OriginNotice {
  key: string;
  kind: string | null;
  body: string | null;
  evidence: unknown;
  reason: string | null;
}

export interface UserContextPayload {
  user_id: string;
  reason: string;
  generated_at: string;

  intelligence: {
    mood_trend_14d: string | null;
    stress_trend_14d: string | null;
    sleep_trend_14d: string | null;
    avg_mood_30d: number | null;
    avg_stress_30d: number | null;
    avg_sleep_30d: number | null;
    checkin_streak_days: number | null;
    checkin_count_30d: number | null;
    dominant_tags_30d: Array<{ tag: string; count: number }>;
  } | null;

  recent_checkins: MoodPoint[];        // last 7
  recent_journal_themes: JournalTheme[]; // last 5
  memory_facts: MemoryFact[];            // top 5 by confidence
  focus_areas: string[];
  carrying: string[];

  origin_notice: OriginNotice | null;
}

export interface BuildContextOptions {
  reason: string;
  seedNoticeKey?: string | null;
}

export async function buildUserContext(
  supabase: SupabaseClient,
  userId: string,
  opts: BuildContextOptions,
): Promise<UserContextPayload> {
  const iso7 = new Date(Date.now() - 7 * 864e5).toISOString();

  const [profileRes, intelRes, checkinsRes, journalRes, memoryRes, noticeRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("life_experiences, custom_focus_areas, onboarding_goals")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("user_intelligence_profile" as any)
      .select(
        "mood_trend_14d, stress_trend_14d, sleep_trend_14d, avg_mood_30d, avg_stress_30d, avg_sleep_30d, checkin_streak_days, checkin_count_30d, dominant_tags_30d",
      )
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("check_ins")
      .select("mood_int, stress_int, sleep_hours, energy_int, feeling_tags, created_at")
      .eq("user_id", userId)
      .gte("created_at", iso7)
      .order("created_at", { ascending: false })
      .limit(7),
    supabase
      .from("reflections")
      .select("id, title, created_at, source")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("user_memory_facts")
      .select("key, value, category, confidence")
      .eq("user_id", userId)
      .order("confidence", { ascending: false })
      .limit(5),
    opts.seedNoticeKey
      ? supabase
          .from("theralink_notices_surfaced")
          .select("notice_key, surfaced_at")
          .eq("user_id", userId)
          .eq("notice_key", opts.seedNoticeKey)
          .order("surfaced_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null } as any),
  ]);

  const profile = (profileRes.data ?? {}) as any;
  const intel = (intelRes.data ?? null) as any;

  const recent_checkins: MoodPoint[] = (checkinsRes.data ?? []).map((c: any) => ({
    at: c.created_at,
    mood: c.mood_int ?? null,
    stress: c.stress_int ?? null,
    sleep: c.sleep_hours ?? null,
    energy: c.energy_int ?? null,
    tags: Array.isArray(c.feeling_tags) ? c.feeling_tags : [],
  }));

  const recent_journal_themes: JournalTheme[] = (journalRes.data ?? []).map((r: any) => ({
    id: r.id,
    title: r.title ?? null,
    at: r.created_at,
    source: r.source ?? null,
  }));

  const memory_facts: MemoryFact[] = (memoryRes.data ?? []).map((m: any) => ({
    key: m.key,
    value: m.value,
    category: m.category ?? null,
    confidence: typeof m.confidence === "number" ? m.confidence : null,
  }));

  const origin = (noticeRes as any)?.data ?? null;
  const origin_notice: OriginNotice | null = origin
    ? {
        key: origin.key,
        kind: origin.kind ?? null,
        body: origin.body ?? null,
        evidence: origin.evidence ?? null,
        reason: origin.generated_reason ?? null,
      }
    : null;

  return {
    user_id: userId,
    reason: opts.reason,
    generated_at: new Date().toISOString(),
    intelligence: intel
      ? {
          mood_trend_14d: intel.mood_trend_14d ?? null,
          stress_trend_14d: intel.stress_trend_14d ?? null,
          sleep_trend_14d: intel.sleep_trend_14d ?? null,
          avg_mood_30d: intel.avg_mood_30d ?? null,
          avg_stress_30d: intel.avg_stress_30d ?? null,
          avg_sleep_30d: intel.avg_sleep_30d ?? null,
          checkin_streak_days: intel.checkin_streak_days ?? null,
          checkin_count_30d: intel.checkin_count_30d ?? null,
          dominant_tags_30d: Array.isArray(intel.dominant_tags_30d) ? intel.dominant_tags_30d : [],
        }
      : null,
    recent_checkins,
    recent_journal_themes,
    memory_facts,
    focus_areas: Array.isArray(profile.custom_focus_areas) ? profile.custom_focus_areas : [],
    carrying: Array.isArray(profile.life_experiences) ? profile.life_experiences : [],
    origin_notice,
  };
}

/**
 * Compact plain-English rendering suitable for injecting into a system prompt.
 * Kept short so it doesn't dominate the model context window.
 */
export function renderContextForPrompt(ctx: UserContextPayload): string {
  const lines: string[] = [];
  lines.push(`Context reason: ${ctx.reason}`);

  if (ctx.intelligence) {
    const i = ctx.intelligence;
    lines.push(
      `Trends (14d): mood ${i.mood_trend_14d ?? "n/a"}, stress ${i.stress_trend_14d ?? "n/a"}, sleep ${i.sleep_trend_14d ?? "n/a"}. ` +
        `30d avg mood ${i.avg_mood_30d ?? "n/a"}, stress ${i.avg_stress_30d ?? "n/a"}, sleep ${i.avg_sleep_30d ?? "n/a"}h. ` +
        `Streak ${i.checkin_streak_days ?? 0}d, ${i.checkin_count_30d ?? 0} check-ins in 30d.`,
    );
    if (i.dominant_tags_30d.length) {
      lines.push(`Frequent feelings: ${i.dominant_tags_30d.slice(0, 5).map((t) => `${t.tag}(${t.count})`).join(", ")}.`);
    }
  }

  if (ctx.recent_checkins.length) {
    const summary = ctx.recent_checkins
      .slice(0, 5)
      .map((c) => `${c.at.slice(0, 10)}:m${c.mood ?? "-"}/s${c.stress ?? "-"}`)
      .join(", ");
    lines.push(`Recent check-ins: ${summary}.`);
  }

  if (ctx.recent_journal_themes.length) {
    lines.push(
      `Recent reflections: ${ctx.recent_journal_themes.map((j) => j.title ?? "(untitled)").join(" • ")}.`,
    );
  }

  if (ctx.memory_facts.length) {
    lines.push(
      `Known about them: ${ctx.memory_facts.map((f) => `${f.key}=${f.value}`).join("; ")}.`,
    );
  }

  if (ctx.carrying.length) lines.push(`Currently carrying: ${ctx.carrying.join(", ")}.`);
  if (ctx.focus_areas.length) lines.push(`Focus areas: ${ctx.focus_areas.join(", ")}.`);

  if (ctx.origin_notice) {
    lines.push(
      `Originating observation (${ctx.origin_notice.kind ?? "notice"}): ${ctx.origin_notice.body ?? ""}` +
        (ctx.origin_notice.reason ? ` — reason: ${ctx.origin_notice.reason}` : ""),
    );
  }

  return lines.join("\n");
}
