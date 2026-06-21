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

    const admin = createClient(SUPABASE_URL, SERVICE);
    const today = todayISO();

    // Already have one for today? Return it.
    const { data: existing } = await admin
      .from("daily_focus")
      .select("*")
      .eq("user_id", user.id)
      .eq("focus_date", today)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ focus: existing }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Gather context: recent check-ins, recent history, risk flags, focus areas.
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const [checkIns, history, riskFlags, profile] = await Promise.all([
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
      admin
        .from("profiles")
        .select("nickname,focus_areas")
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

    const ctx = {
      today,
      nickname: profile.data?.nickname ?? null,
      focus_areas: profile.data?.focus_areas ?? [],
      recent_check_ins: (checkIns.data ?? []).map((c: any) => ({
        mood: c.mood_int,
        stress: c.stress_int,
        tags: c.feeling_tags,
        note: typeof c.reflection === "string" ? c.reflection.slice(0, 200) : null,
        at: c.created_at,
      })),
      recent_focus_titles: (history.data ?? []).map((h: any) => h.title),
      recent_focus_categories: (history.data ?? []).map((h: any) => h.category),
      has_risk_flag: (riskFlags.data ?? []).length > 0,
    };

    let focus: any = null;

    if (LOVABLE_API_KEY) {
      const system = `You are a clinical therapist generating ONE short daily intervention for a client based on their recent state. The intervention must:
- Be ~20-30 words, warm, plain English, never preachy or generic.
- Directly reflect what the client is going through (use their recent mood, stress, tags, notes).
- Never repeat any title in recent_focus_titles.
- Vary the category from the last 3 categories when possible.
- Pick a ctaRoute that fits the intervention — not always journaling.

Output STRICT JSON only, no prose, matching:
{
  "category": one of ${JSON.stringify(CATEGORIES)},
  "title": "3-5 word title, Title Case",
  "prompt": "the intervention (20-30 words, second person)",
  "ctaLabel": "2-4 word action label",
  "ctaRoute": one of ${JSON.stringify(ALLOWED_ROUTES)}
}

Route guidance:
- /journal/new — when reflection in writing fits
- /emergency-calm — for somatic regulation / breath / nervous-system reset
- /moments/ground — grounding when dissociated or overwhelmed
- /moments/spiralling — when looping thoughts dominate
- /moments/overwhelmed — when capacity is exceeded
- /ritual/evening — winding down, evenings
- /companions — guided read on a theme
- /check-in — if no check-in today and one would help
- /skills — to practice a specific skill
- none — when the focus is a mindset/reframe to carry through the day (label e.g. "Got it")`;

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
        category: "self_compassion",
        title: "A Soft Start",
        prompt:
          "Whatever today brings, you don't have to meet it perfectly. One small kind thing toward yourself is enough.",
        ctaLabel: "Got it",
        ctaRoute: "none",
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
      // race: someone else inserted, re-read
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
