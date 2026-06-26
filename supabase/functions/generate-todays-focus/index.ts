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
  "/emergency-calm",
  "/moments/ground",
  "/moments/spiralling",
  "/moments/overwhelmed",
  "/ritual/evening",
  "/companions",
  "/check-in",
  "/skills",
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

    // Recent context.
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const [checkIns, history, riskFlags] = await Promise.all([
      admin
        .from("check_ins")
        .select("mood_int,stress_int,feeling_tags,reflection,created_at")
        .eq("user_id", user.id)
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(20),
      admin
        .from("daily_focus")
        .select("title,category,focus_date")
        .eq("user_id", user.id)
        .order("focus_date", { ascending: false })
        .limit(14),
      admin
        .from("risk_flags")
        .select("created_at,severity")
        .eq("user_id", user.id)
        .gte("created_at", since)
        .limit(5),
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

    const ci = checkIns.data ?? [];
    const todayHas = ci.some((c: any) => (c.created_at || "").slice(0, 10) === today);
    const signal = {
      avg_mood_7d: avg(ci.map((c: any) => c.mood_int).filter((n: any) => typeof n === "number")),
      avg_stress_7d: avg(ci.map((c: any) => c.stress_int).filter((n: any) => typeof n === "number")),
      top_tags_7d: topTags(ci),
      latest_reflection: typeof ci[0]?.reflection === "string" ? ci[0].reflection.slice(0, 240) : null,
      check_in_today: todayHas,
      check_ins_7d_count: ci.length,
      has_risk_flag: (riskFlags.data ?? []).length > 0,
    };

    const ctx = {
      today,
      nickname: profile?.nickname ?? null,
      focus_areas: focusAreas,
      custom_focus_areas: customAreas,
      preferred_categories: preferredCategories,
      preferred_routes: preferredRoutes,
      signal,
      recent_focus_titles: (history.data ?? []).map((h: any) => h.title),
      recent_focus_categories: (history.data ?? []).map((h: any) => h.category),
    };

    let focus: any = null;

    if (LOVABLE_API_KEY) {
      const system = `You are a clinical therapist generating ONE short daily intervention for a client. The intervention must:
- Be ~20-30 words, warm, plain English, never preachy or generic.
- Anchor in the client's selected focus_areas (their long-term theme). If preferred_categories is non-empty, pick the category from there unless the recent signal strongly demands otherwise (e.g. risk flag, very high stress).
- Adapt wording and ctaRoute to the most recent signal: high stress or risk → grounding/breath route; rumination tags → /moments/spiralling; low mood → self_compassion; calm week → reinforcement/gratitude/resilience.
- Never repeat any title in recent_focus_titles. Vary category from the last 3 in recent_focus_categories when possible.
- If preferred_routes is non-empty, prefer one of them when it fits; otherwise pick any allowed route.

Output STRICT JSON only, no prose, matching:
{
  "category": one of ${JSON.stringify(CATEGORIES)},
  "title": "3-5 word title, Title Case",
  "prompt": "the intervention (20-30 words, second person)",
  "ctaLabel": "2-4 word action label",
  "ctaRoute": one of ${JSON.stringify(ALLOWED_ROUTES)}
}

Route guidance:
- /journal/new — reflection in writing fits
- /emergency-calm — somatic regulation / breath / nervous-system reset
- /moments/ground — grounding when dissociated or overwhelmed
- /moments/spiralling — looping thoughts dominate
- /moments/overwhelmed — capacity exceeded
- /ritual/evening — winding down, evenings
- /companions — guided read on a theme
- /check-in — if no check-in today and one would help
- /skills — practice a specific skill
- none — mindset/reframe to carry through the day (label e.g. "Got it")`;

      const userMsg = `Client context:\n${JSON.stringify(ctx, null, 2)}\n\nGenerate today's focus.`;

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
            typeof parsed.title === "string" &&
            typeof parsed.prompt === "string"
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

    if (!focus) {
      focus = {
        category: preferredCategories[0] ?? "self_compassion",
        title: "A Soft Start",
        prompt:
          "Whatever today brings, you don't have to meet it perfectly. One small kind thing toward yourself is enough.",
        ctaLabel: "Got it",
        ctaRoute: preferredRoutes[0] ?? "none",
      };
    }

    const insert = {
      user_id: user.id,
      focus_date: today,
      category: focus.category,
      title: focus.title,
      prompt: focus.prompt,
      cta_label: focus.ctaLabel,
      cta_route: focus.ctaRoute,
      source: LOVABLE_API_KEY ? "ai" : "fallback",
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
