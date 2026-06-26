import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CATEGORIES = [
  "emotional_awareness",
  "anxiety_management",
  "overthinking_reduction",
  "self_esteem",
  "boundaries",
  "mindfulness",
  "stress_management",
  "gratitude",
  "resilience",
  "self_compassion",
];

const ALLOWED_ROUTES = [
  "/journal/new",
  "/reflect",
  "/emergency-calm",
  "/moments/ground",
  "/moments/spiralling",
  "/moments/overwhelmed",
  "/moments/grief",
  "/moments/anger",
  "/moments/faraway",
  "/ritual/evening",
  "/companions",
  "/check-in",
  "/skill-library",
  "none",
];

// Map focus-area ids/keywords to preferred focus categories + routes.
// Matching is substring (lowercased) so v2 ids like "anxiety_panic" or
// "overthinking_rumination" all flow through.
const FOCUS_AREA_MAP: Array<{ match: string[]; categories: string[]; route?: string }> = [
  { match: ["anxiet", "panic", "worry"], categories: ["anxiety_management", "mindfulness"], route: "/emergency-calm" },
  { match: ["overthink", "rumination", "spiral"], categories: ["overthinking_reduction", "mindfulness"], route: "/moments/spiralling" },
  { match: ["self_worth", "self-worth", "self_esteem", "self-esteem", "confidence", "inner_critic"], categories: ["self_esteem", "self_compassion"] },
  { match: ["boundar", "people_pleas"], categories: ["boundaries", "self_esteem"] },
  { match: ["stress", "burnout", "overwhelm"], categories: ["stress_management", "mindfulness"], route: "/moments/overwhelmed" },
  { match: ["sleep", "evening", "insomnia"], categories: ["mindfulness", "stress_management"], route: "/ritual/evening" },
  { match: ["grief", "loss"], categories: ["self_compassion", "emotional_awareness"] },
  { match: ["trauma", "ptsd", "ground"], categories: ["self_compassion", "mindfulness"], route: "/moments/ground" },
  { match: ["depress", "low_mood", "shutdown"], categories: ["self_compassion", "resilience"] },
  { match: ["anger", "irritab"], categories: ["emotional_awareness", "mindfulness"] },
  { match: ["relationship", "connection"], categories: ["boundaries", "emotional_awareness"] },
];

function preferencesFromFocusAreas(ids: string[], custom: string[]) {
  const haystack = [...ids, ...custom].map((s) => String(s).toLowerCase());
  const cats = new Set<string>();
  const routes = new Set<string>();
  for (const entry of FOCUS_AREA_MAP) {
    if (entry.match.some((m) => haystack.some((h) => h.includes(m)))) {
      entry.categories.forEach((c) => cats.add(c));
      if (entry.route) routes.add(entry.route);
    }
  }
  return { preferredCategories: [...cats], preferredRoutes: [...routes] };
}

function avg(nums: number[]) {
  if (!nums.length) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

function topTags(checkIns: any[], n = 3) {
  const freq = new Map<string, number>();
  for (const c of checkIns) {
    for (const t of c.feeling_tags || []) {
      const k = String(t).toLowerCase();
      freq.set(k, (freq.get(k) || 0) + 1);
    }
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    const user = userData?.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let body: any = {};
    try { body = await req.json(); } catch { /* ignore */ }
    const force = body?.force === true;
    const TIME_BANDS = ["morning", "midday", "evening", "late_night"] as const;
    type Band = typeof TIME_BANDS[number];
    const time_band: Band = (TIME_BANDS as readonly string[]).includes(body?.time_band)
      ? body.time_band as Band
      : "morning";

    const ANCHORS: Record<Band, string> = {
      morning: "Good morning. A good day to start with one small thing.",
      midday: "Halfway through. How's the day sitting with you?",
      evening: "The day is winding down. Give yourself permission to let it.",
      late_night: "It's late. Whatever brought you here, you don't have to figure it out tonight.",
    };
    const anchor = ANCHORS[time_band];

    const admin = createClient(SUPABASE_URL, SERVICE);
    const today = todayISO();

    const { data: profile } = await admin
      .from("profiles")
      .select("nickname,life_experiences,custom_focus_areas,focus_areas_updated_at,onboarding_goals")
      .eq("id", user.id)
      .maybeSingle();

    const focusUpdatedAt = profile?.focus_areas_updated_at ? new Date(profile.focus_areas_updated_at).getTime() : 0;

    const { data: existing } = await admin
      .from("daily_focus")
      .select("*")
      .eq("user_id", user.id)
      .eq("focus_date", today)
      .eq("time_band", time_band)
      .maybeSingle();

    const cachedAt = existing?.created_at ? new Date(existing.created_at).getTime() : 0;
    const cacheStale = focusUpdatedAt > cachedAt;

    if (existing && !force && !cacheStale) {
      return new Response(JSON.stringify({ focus: existing }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (existing) {
      await admin.from("daily_focus").delete().eq("id", existing.id);
    }

    // Recent context — read deeper than 7 days so we can compare yesterday + trend + rhythm.
    const since14 = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const since30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const [checkInsRes, historyRes, riskFlagsRes, momentEntriesRes] = await Promise.all([
      admin
        .from("check_ins")
        .select("mood_int,stress_int,feeling_tags,reflection_text,created_at")
        .eq("user_id", user.id)
        .gte("created_at", since14)
        .order("created_at", { ascending: false })
        .limit(60),
      admin
        .from("daily_focus")
        .select("title,category,focus_date,anchor")
        .eq("user_id", user.id)
        .order("focus_date", { ascending: false })
        .limit(14),
      admin
        .from("risk_flags")
        .select("created_at,severity")
        .eq("user_id", user.id)
        .gte("created_at", since14)
        .limit(5),
      admin
        .from("user_tool_entries")
        .select("tool_type,created_at")
        .eq("user_id", user.id)
        .gte("created_at", since30)
        .like("tool_type", "moment_%")
        .limit(200),
    ]);

    // Flatten life experiences into a string list.
    const lifeExperiences: string[] = [];
    const le = profile?.life_experiences;
    if (Array.isArray(le)) {
      for (const g of le) {
        if (typeof g === "string") lifeExperiences.push(g);
        else if (g && typeof g === "object") {
          if (Array.isArray((g as any).items)) {
            for (const it of (g as any).items) {
              if (typeof it === "string") lifeExperiences.push(it);
              else if (it && typeof it === "object" && typeof (it as any).id === "string") lifeExperiences.push((it as any).id);
            }
          }
          if (typeof (g as any).id === "string") lifeExperiences.push((g as any).id);
        }
      }
    }
    const onboardingGoals = Array.isArray(profile?.onboarding_goals)
      ? (profile!.onboarding_goals as any[]).flatMap((g: any) => {
          if (typeof g === "string") return [g];
          if (g?.id) return [String(g.id)];
          return [];
        })
      : [];
    const customAreas = (profile?.custom_focus_areas as string[] | null) ?? [];
    const focusAreas = [...new Set([...lifeExperiences, ...onboardingGoals])];

    const { preferredCategories, preferredRoutes } = preferencesFromFocusAreas(focusAreas, customAreas);

    const ci = checkInsRes.data ?? [];
    const last7 = ci.filter((c: any) => new Date(c.created_at).getTime() >= Date.now() - 7 * 86400000);
    const todayHas = ci.some((c: any) => (c.created_at || "").slice(0, 10) === today);
    const yISO = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const yesterday = ci.find((c: any) => (c.created_at || "").slice(0, 10) === yISO) || null;
    const yesterdayFocus = (historyRes.data ?? []).find((h: any) => h.focus_date === yISO) || null;

    // Mood trend — simple linear slope over last 5 days (mood values present).
    const last5Mood = ci
      .filter((c: any) => typeof c.mood_int === 'number')
      .slice(0, 5)
      .reverse()
      .map((c: any) => c.mood_int);
    let moodTrend: 'improving' | 'declining' | 'flat' | 'unknown' = 'unknown';
    if (last5Mood.length >= 4) {
      const first = last5Mood[0];
      const last = last5Mood[last5Mood.length - 1];
      const diff = last - first;
      moodTrend = diff >= 1 ? 'improving' : diff <= -1 ? 'declining' : 'flat';
    }

    // Sustained low mood — ≥5 of last 7 with mood < 4.
    const lowMoodCount = last7.filter((c: any) => typeof c.mood_int === 'number' && c.mood_int < 4).length;
    const sustainedLow = lowMoodCount >= 5;

    // Streak — consecutive distinct days ending today or yesterday.
    const distinctDays = new Set(ci.map((c: any) => (c.created_at || "").slice(0, 10)));
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      if (distinctDays.has(d)) streak++;
      else if (i === 0) continue; // allow no check-in yet today
      else break;
    }

    // Typical check-in hour — histogram from last 14 days.
    const hourCounts: Record<number, number> = {};
    for (const c of ci) {
      const h = new Date(c.created_at).getHours();
      hourCounts[h] = (hourCounts[h] || 0) + 1;
    }
    const sortedHours = Object.entries(hourCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h]) => Number(h));
    const currentHour = new Date().getHours();
    const unusualTime = sortedHours.length >= 2 && !sortedHours.some((h) => Math.abs(h - currentHour) <= 2);

    // Untouched Moments relevant to life_context.
    const ALL_MOMENTS = ['spiralling', 'overwhelmed', 'ground', 'faraway', 'anger', 'grief'];
    const triedMoments = new Set<string>();
    for (const e of (momentEntriesRes.data ?? [])) {
      const m = String(e.tool_type || '').replace(/^moment_/, '');
      if (m) triedMoments.add(m);
    }
    const MOMENT_AFFINITY: Record<string, string[]> = {
      grief: ['grieving', 'loss', 'pregnancy_loss', 'breakup_or_divorce'],
      anger: ['anger', 'irritab', 'conflict'],
      overwhelmed: ['burnt_out', 'overwhelm', 'caring_for_someone'],
      spiralling: ['anxiet', 'overthink', 'rumination', 'panic'],
      ground: ['trauma', 'ptsd', 'specific_event'],
      faraway: ['not_feeling_like_myself', 'numb', 'disconnect'],
    };
    const lifeHaystack = [...focusAreas, ...customAreas].map((s) => String(s).toLowerCase()).join(' ');
    const relevantUntouched = ALL_MOMENTS.find((m) =>
      !triedMoments.has(m) && (MOMENT_AFFINITY[m] || []).some((k) => lifeHaystack.includes(k))
    ) || null;

    // Latest substantive reflection (>5 words) — used for the memory line.
    const substantiveReflection = (() => {
      for (const c of ci) {
        const r = typeof c.reflection_text === 'string' ? c.reflection_text.trim() : '';
        if (r.split(/\s+/).filter(Boolean).length > 5) return r.slice(0, 240);
      }
      return null;
    })();

    const signal = {
      avg_mood_7d: avg(last7.map((c: any) => c.mood_int).filter((n: any) => typeof n === "number")),
      avg_stress_7d: avg(last7.map((c: any) => c.stress_int).filter((n: any) => typeof n === "number")),
      top_tags_7d: topTags(last7),
      check_in_today: todayHas,
      check_ins_7d_count: last7.length,
      consecutive_streak: streak,
      sustained_low_mood: sustainedLow,
      mood_trend_5d: moodTrend,
      yesterday: yesterday ? {
        mood: yesterday.mood_int,
        stress: yesterday.stress_int,
        tags: yesterday.feeling_tags,
        was_hard: (yesterday.mood_int != null && yesterday.mood_int <= 3) || (yesterday.stress_int != null && yesterday.stress_int >= 8),
      } : null,
      yesterday_focus_title: yesterdayFocus?.title ?? null,
      typical_hours: sortedHours,
      current_hour: currentHour,
      unusual_time: unusualTime,
      relevant_untouched_moment: relevantUntouched,
      substantive_reflection: substantiveReflection,
      has_risk_flag: (riskFlagsRes.data ?? []).length > 0,
    };


    const ctx = {
      today,
      time_band,
      anchor,
      nickname: profile?.nickname ?? null,
      focus_areas: focusAreas,
      custom_focus_areas: customAreas,
      preferred_categories: preferredCategories,
      preferred_routes: preferredRoutes,
      signal,
      recent_focus_titles: (historyRes.data ?? []).map((h: any) => h.title),
      recent_focus_categories: (historyRes.data ?? []).map((h: any) => h.category),
    };

    // Fall back to anchor-only when we don't have enough signal to personalise.
    const sparseSignal =
      focusAreas.length === 0 && customAreas.length === 0 && ci.length < 2;

    let focus: any = null;

    if (LOVABLE_API_KEY && !sparseSignal) {
      const system = `You write the ADAPTIVE LAYER of Today's Focus for a mental health app. The client already sees a fixed time-of-day anchor sentence. Your job is ONE short follow-on sentence (the "extension") that continues the anchor — personalised to THIS user's actual week, rhythm, and current state.

Read the signal block carefully and choose a TONE MODE before writing:
- HEAVY: signal.sustained_low_mood = true OR mood_trend_5d = "declining" OR yesterday.was_hard = true.
  → Shorter, softer sentences. No tasks. Permission language. If yesterday was hard, open with continuity: e.g. "Yesterday was heavy. Today doesn't have to fix anything." Route preference: "none" or /moments/ground or /emergency-calm.
- IMPROVING: mood_trend_5d = "improving" AND no sustained low.
  → Quietly celebratory, noticing the shift. E.g. "Something has been shifting this week — keep what's working." Route can be expansive.
- STABLE: avg_mood_7d ≥ 5 and trend "flat" and not low.
  → Warm but slightly more direct. Suggest journal, reflection, or a Moment.
- NEW USER: check_ins_7d_count ≤ 1.
  → Open, welcoming, no assumptions. Introduce one gentle tool.

Other rules:
- Anchor in life_context (focus_areas + custom_focus_areas) FIRST.
- If consecutive_streak ≥ 5, you may quietly acknowledge it ("You've been showing up for yourself this week. That matters more than it sounds.") — never use the word "streak", never gamify.
- If unusual_time = true and current_hour is far from typical_hours, you may acknowledge ("You're here earlier than usual.").
- If signal.relevant_untouched_moment is non-null AND tone is NOT HEAVY, you may suggest it as the route: "/moments/<that-id>" with a soft line like "There's something here you haven't tried yet."
- has_risk_flag or very high stress → grounding/breath suggestion, route /emergency-calm or /moments/ground. Never escalate.
- If signal.substantive_reflection is present, you MAY reference its CONTENT subtly — never quote the question, never paste the whole thing.
- Avoid any title in recent_focus_titles. Vary category from the last 3 recent_focus_categories.
- Max 25 words. Plain English. Second person. No clinical jargon, no preaching, no emoji.

Output STRICT JSON only:
{
  "category": one of ${JSON.stringify(CATEGORIES)},
  "extension": "the continuation sentence (≤25 words)",
  "ctaLabel": "2-4 word action label (empty string if ctaRoute is 'none')",
  "ctaRoute": one of ${JSON.stringify(ALLOWED_ROUTES)}
}`;

      const userMsg = `Anchor (already shown to client): "${anchor}"\n\nClient context:\n${JSON.stringify(ctx, null, 2)}\n\nWrite the adaptive extension.`;

      const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: system },
            { role: "user", content: userMsg },
          ],
          response_format: { type: "json_object" },
        }),
      });

      if (resp.ok) {
        const json = await resp.json();
        const raw = json?.choices?.[0]?.message?.content;
        try {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (
            parsed &&
            CATEGORIES.includes(parsed.category) &&
            ALLOWED_ROUTES.includes(parsed.ctaRoute) &&
            typeof parsed.extension === "string" &&
            parsed.extension.trim().length > 0
          ) {
            focus = parsed;
          }
        } catch {
          /* fall through to fallback */
        }
      } else {
        console.error("AI gateway error", resp.status, await resp.text());
      }
    }

    // Anchor-only fallback (no extension, no CTA).
    if (!focus) {
      focus = {
        category: preferredCategories[0] ?? "self_compassion",
        extension: "",
        ctaLabel: "",
        ctaRoute: "none",
      };
    }

    const insert = {
      user_id: user.id,
      focus_date: today,
      time_band,
      anchor,
      extension: focus.extension ?? "",
      category: focus.category,
      title: anchor,
      prompt: focus.extension ?? "",
      cta_label: focus.ctaLabel ?? "",
      cta_route: focus.ctaRoute ?? "none",
      source: focus.extension ? "ai" : "anchor_only",
    };

    const { data: saved, error: insertErr } = await admin
      .from("daily_focus")
      .insert(insert)
      .select("*")
      .single();



    if (insertErr) {
      const { data: again } = await admin
        .from("daily_focus")
        .select("*")
        .eq("user_id", user.id)
        .eq("focus_date", today)
        .maybeSingle();
      if (again) {
        return new Response(JSON.stringify({ focus: again }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw insertErr;
    }

    return new Response(JSON.stringify({ focus: saved }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("generate-todays-focus error", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
