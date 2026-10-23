// generate-checkin-question
// One opening check-in question, written for this person on this day.
//
// It is shaped by their focus areas, what they have written in recent
// check-ins, how their mood has been moving, and the time of day — so the
// question changes as things improve or shift rather than repeating the same
// line forever. If anything is unavailable the caller keeps its own
// deterministic question, so the check-in never stalls.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { buildTonePrompt } from "../_shared/tone.ts";
import { recentMomentWriting, formatMomentWriting } from "../_shared/moment-writing.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Band = "morning" | "afternoon" | "evening" | "late_night";

function trendOf(moods: number[]): "improving" | "worsening" | "steady" | null {
  if (moods.length < 4) return null;
  const recent = moods.slice(0, Math.ceil(moods.length / 2));
  const older = moods.slice(Math.ceil(moods.length / 2));
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const diff = avg(recent) - avg(older);
  if (diff >= 1) return "improving";
  if (diff <= -1) return "worsening";
  return "steady";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { data: userData, error: userErr } = await verifyJwt(req.headers.get("Authorization"));
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;

    const gcqIp = ipPrefixFromRequest(req);
    const gcqRlUser = await checkRateLimit(`generate-checkin-question:user:${user.id}`, 20, 60);
    const gcqRlIp = await checkRateLimit(`generate-checkin-question:ip:${gcqIp}`, 60, 60);
    if (!gcqRlUser.allowed || !gcqRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const band: Band = ["morning", "afternoon", "evening", "late_night"].includes(body?.time_band)
      ? body.time_band
      : "afternoon";

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) {
      return new Response(JSON.stringify({ question: null, source: "no_key" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const gcqConsentDenied = await requireAiConsent(admin, user.id, "personalization", corsHeaders);
    if (gcqConsentDenied) return gcqConsentDenied;

    const [profileRes, checkinRes] = await Promise.all([
      admin
        .from("profiles")
        .select("life_experiences, custom_focus_areas, onboarding_goals, pronouns, tone_preferences, focus_area_context")
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("check_ins")
        .select("mood_int, feeling_tags, reflection_text, opening_question, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(7),
    ]);

    const profile = profileRes.data as any;
    const recent = ((checkinRes.data as any[]) ?? []).filter(Boolean);

    const focusAreas: string[] = [...new Set([
      ...(Array.isArray(profile?.life_experiences) ? profile.life_experiences : []),
      ...(Array.isArray(profile?.onboarding_goals) ? profile.onboarding_goals : []),
      ...(Array.isArray(profile?.custom_focus_areas) ? profile.custom_focus_areas : []),
    ]
      .map((v) => (typeof v === "string" ? v : v?.id ?? ""))
      .map((f) => String(f).replace(/[_-]+/g, " ").trim())
      .filter(Boolean))];

    const moods = recent
      .map((r) => r.mood_int)
      .filter((m): m is number => typeof m === "number");
    const trend = trendOf(moods);
    const tags = [...new Set(recent.flatMap((r) => (Array.isArray(r.feeling_tags) ? r.feeling_tags : [])))].slice(0, 8);
    const lastWords = recent.find((r) => typeof r.reflection_text === "string" && r.reflection_text.trim())?.reflection_text ?? null;
    const asked = recent.map((r) => r.opening_question).filter(Boolean).slice(0, 5);

    // Rotate through every focus area: pick the one least mentioned in
    // recently asked questions so each area gets covered over time.
    const askedText = asked.join(" ").toLowerCase();
    const coverage = (f: string) =>
      f.toLowerCase().split(/\s+/).filter((w) => w.length > 3 && askedText.includes(w)).length;
    const todaysArea = focusAreas.length
      ? [...focusAreas].sort((a, b) => coverage(a) - coverage(b))[0]
      : null;

    const parts: string[] = [`Time of day: ${band.replace("_", " ")}.`];
    if (focusAreas.length) parts.push(`Everything they are working on: ${focusAreas.join(", ")}.`);
    if (todaysArea) parts.push(`Today's question should be about: ${todaysArea}.`);
    const ctx = profile?.focus_area_context && typeof profile.focus_area_context === "object" ? profile.focus_area_context as Record<string, unknown> : {};
    const notes = Object.entries(ctx)
      .filter(([, v]) => typeof v === "string" && (v as string).trim())
      .map(([k, v]) => `${k.replace(/[_-]+/g, " ")}: "${String(v).slice(0, 200)}"`)
      .slice(0, 6);
    if (notes.length) parts.push(`What they told us about their situation (refer to the specific detail for today's area when there is one): ${notes.join("; ")}.`);
    if (trend) parts.push(`Mood over their last few check-ins: ${trend}.`);
    if (moods.length) parts.push(`Most recent mood (1-10): ${moods[0]}.`);
    if (tags.length) parts.push(`Recent feelings recorded: ${tags.join(", ")}.`);
    if (lastWords) parts.push(`Last thing they wrote: "${String(lastWords).slice(0, 220)}".`);
    {
      const mw = formatMomentWriting(await recentMomentWriting(admin, user.id, 7, 5).catch(() => []));
      if (mw) parts.push(`Things they wrote recently in moments and exercises (their own words; use only when relevant to what they are doing now, never quote back verbatim at length):\n${mw}`);
    }
    if (asked.length) parts.push(`Questions already asked recently (do not repeat these): ${asked.map((q) => `"${q}"`).join("; ")}.`);

    const system = `You write ONE opening question for a daily mental health check-in.
Rules:
- A single question, 5-18 words, ending in a question mark.
- If they wrote a note about today's area, ask about that specific situation by name (e.g. the exam, the partner, the job), not the general category.
- Second person, warm, plain English. No jargon, no emojis, no quotation marks.
- The question must be about how they are FEELING right now in relation to the named focus area for today (emotionally or in their body), not about tasks or plans.
- Open, never leading or assuming how they feel today.
- If things are improving, ask about that rather than about struggle.
- Fit the time of day.
- Must be different from the questions already asked recently.
- Never mention the app, therapy, tools, or scores.
Return ONLY the question.${buildTonePrompt(profile)}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: parts.join("\n") },
        ],
        temperature: 0.8,
      }),
    });

    if (!res.ok) {
      console.warn("checkin-question gateway", res.status);
      return new Response(JSON.stringify({ question: null, source: "gateway_error" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    let question: string = data?.choices?.[0]?.message?.content ?? "";
    question = question.trim().replace(/^["'“”]+|["'“”]+$/g, "").trim();
    if (!question.endsWith("?") || question.length < 10 || question.length > 140) {
      return new Response(JSON.stringify({ question: null, source: "rejected" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ question, source: "ai" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-checkin-question error", e);
    return new Response(JSON.stringify({ question: null, source: "error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
