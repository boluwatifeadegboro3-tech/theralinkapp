// Generates a personalized daily plan for the signed-in user using Lovable AI.
// Returns { themeLine, steps: [{kind,title,why,route}] } as JSON.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_ROUTES = [
  "/check-in",
  "/moments/ground",
  "/moments/overwhelmed",
  "/moments/anger",
  "/moments/grief",
  "/moments/far-away",
  "/moments/spiralling",
  "/emergency-calm",
  "/tools",
  "/tools/cold-reset",
  "/tools/tipp",
  "/ritual/evening",
  "/journal?compose=1",
  "/skill-library",
  "/tracks",
  "/companions/co-anxiety",
  "/companions/co-grief",
  "/companions/co-burnout",
  "/companions/co-sleep",
  "/companions/co-anger",
  "/companions/co-loneliness",
  "/companions/co-self-worth",
  "/companions/co-relationships",
];

const ALLOWED_KINDS = ["skill", "tool", "companion", "journal", "ritual", "check-in"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    const body = await req.json().catch(() => ({}));
    const forceRefresh = !!body.refresh;
    const today = new Date().toISOString().slice(0, 10);

    // Existing row for today?
    const { data: existing } = await supabase
      .from("daily_plans")
      .select("*")
      .eq("user_id", userId)
      .eq("plan_date", today)
      .maybeSingle();

    if (existing && !forceRefresh) {
      return new Response(JSON.stringify({ plan: existing, cached: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (existing && forceRefresh && existing.refresh_count >= 3) {
      return new Response(JSON.stringify({ error: "refresh_limit", plan: existing }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Gather context
    const [{ data: profile }, { data: focus }, { data: checkIns }, { data: journals }, { data: tools }] =
      await Promise.all([
        supabase.from("profiles").select("nickname, onboarding_goals").eq("id", userId).maybeSingle(),
        supabase.from("user_focus_areas").select("focus_area_id").eq("user_id", userId),
        supabase.from("check_ins").select("mood_int,stress_int,feeling_tags,reflection_text,created_at")
          .eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
        supabase.from("check_ins").select("reflection_text,free_text,created_at")
          .eq("user_id", userId).order("created_at", { ascending: false }).limit(10),
        supabase.from("user_tool_entries").select("tool_id,tool_type,completed_at")
          .eq("user_id", userId).order("completed_at", { ascending: false }).limit(30),
      ]);

    const ctx = {
      nickname: profile?.nickname || "friend",
      focusAreas: (focus ?? []).map((f: any) => f.focus_area_id),
      onboardingGoals: profile?.onboarding_goals || [],
      recentCheckIns: (checkIns ?? []).slice(0, 7).map((c: any) => ({
        mood: c.mood_int, stress: c.stress_int, tags: c.feeling_tags || [],
        note: (c.reflection_text || "").slice(0, 200),
      })),
      recentJournals: (journals ?? []).slice(0, 5).map((j: any) =>
        ((j.reflection_text || j.free_text || "") as string).slice(0, 200)
      ).filter(Boolean),
      recentToolKinds: Array.from(new Set((tools ?? []).map((t: any) => t.tool_type || t.tool_id).filter(Boolean))).slice(0, 20),
    };

    const system = `You are TheraLink's daily clinical guide for ${ctx.nickname}.
Generate a SHORT personalized plan for today (3-4 steps) based on what they're going through.
Use plain English, clinical tone, physiological focus. No hustle language, no toxic positivity.
This is NOT a crisis service. Avoid repeating things they did recently.

Each step must use one of these kinds: skill, tool, companion, journal, ritual, check-in.
Each route MUST be one of: ${ALLOWED_ROUTES.join(", ")}.

Return ONLY valid JSON with this exact shape:
{
  "themeLine": "one sentence summarising why this plan today",
  "steps": [
    { "kind": "skill", "title": "short plain-English title", "why": "one sentence connecting to their state", "route": "/moments/ground" }
  ]
}`;

    const userMsg = `Context (JSON):\n${JSON.stringify(ctx)}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: system },
          { role: "user", content: userMsg },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const txt = await aiRes.text();
      console.error("AI error", aiRes.status, txt);
      return new Response(JSON.stringify({ error: "ai_failed", status: aiRes.status }), {
        status: aiRes.status === 429 || aiRes.status === 402 ? aiRes.status : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiRes.json();
    const content = aiJson?.choices?.[0]?.message?.content || "{}";
    let parsed: any;
    try { parsed = JSON.parse(content); } catch { parsed = {}; }

    const themeLine = String(parsed.themeLine || "Something gentle for today.").slice(0, 200);
    const rawSteps = Array.isArray(parsed.steps) ? parsed.steps : [];
    const steps = rawSteps
      .filter((s: any) => s && ALLOWED_KINDS.includes(s.kind) && ALLOWED_ROUTES.includes(s.route))
      .slice(0, 4)
      .map((s: any) => ({
        kind: String(s.kind),
        title: String(s.title || "").slice(0, 80),
        why: String(s.why || "").slice(0, 200),
        route: String(s.route),
        done_at: null as string | null,
      }));

    if (steps.length === 0) {
      // Fallback
      steps.push(
        { kind: "check-in", title: "Quick check-in", why: "A 30-second pulse keeps the thread going.", route: "/check-in", done_at: null },
        { kind: "skill", title: "5-4-3-2-1 grounding", why: "Helps settle the nervous system.", route: "/moments/ground", done_at: null },
        { kind: "journal", title: "Write one line", why: "Naming what's here makes it lighter.", route: "/journal?compose=1", done_at: null },
      );
    }

    let saved;
    if (existing) {
      const { data, error } = await supabase
        .from("daily_plans")
        .update({
          theme_line: themeLine,
          steps,
          refresh_count: existing.refresh_count + 1,
          generated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select()
        .single();
      if (error) throw error;
      saved = data;
    } else {
      const { data, error } = await supabase
        .from("daily_plans")
        .insert({
          user_id: userId,
          plan_date: today,
          theme_line: themeLine,
          steps,
        })
        .select()
        .single();
      if (error) throw error;
      saved = data;
    }

    return new Response(JSON.stringify({ plan: saved, cached: false }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-daily-plan error", e);
    return new Response(JSON.stringify({ error: String((e as Error).message || e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
