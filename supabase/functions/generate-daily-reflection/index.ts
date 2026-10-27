// generate-daily-reflection
// Produces a single warm, present-tense reflective sentence tailored to
// what the signed-in user is actually facing right now: today's Carrying
// tags, most recent check-in, wellbeing trend, and intelligence snapshot.
// Never a generic motivational quote.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { buildTonePrompt } from "../_shared/tone.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CARRY_LABELS: Record<string, string> = {
  mind_wont_switch_off: "a mind that won't switch off",
  feel_overwhelmed: "feeling overwhelmed",
  burnt_out: "burnout",
  worried_about_relationship: "worry about a relationship",
  grieving_someone: "grief",
  emotionally_exhausted: "emotional exhaustion",
  conflict_with_family: "conflict at home",
  feel_lonely: "loneliness",
  low_mood: "low mood",
  anxious: "anxiety",
  work_stress: "pressure at work",
};

function labelFor(tag: unknown): string {
  const key = typeof tag === "string" ? tag : String((tag as any)?.label ?? (tag as any)?.id ?? tag ?? "");
  return CARRY_LABELS[key] ?? key.replace(/[_-]+/g, " ");
}

function fallbackReflection(ctx: {
  carrying: string[];
  customFocus: string[];
  mood: number | null;
  worsening: string | null;
}): string {
  const first = ctx.carrying[0] ?? ctx.customFocus[0];
  if (ctx.worsening) {
    return `Your ${ctx.worsening.replace(/_/g, " ")} has been asking for attention lately — noticing it counts as caring for yourself.`;
  }
  if (first) {
    const label = labelFor(first);
    return `Carrying ${label} takes real energy — go gently with yourself today, one small step is enough.`;
  }
  if (typeof ctx.mood === "number" && ctx.mood <= 4) {
    return "Heavy days don't undo the progress you've made — being here, checking in, already counts.";
  }
  if (typeof ctx.mood === "number" && ctx.mood >= 8) {
    return "Notice what's feeling lighter today — those small wins are worth pausing on.";
  }
  return "Whatever today holds, showing up for yourself in small ways is enough.";
}

async function llmReflection(ctx: {
  carrying: string[];
  customFocus: string[];
  customText: string | null;
  mood: number | null;
  feelingTags: string[];
  recentReflection: string | null;
  focusTheme: string | null;
  worsening: string | null;
  dominantThemes: string[];
  tone: string;
  language?: string | null;
}): Promise<string | null> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return null;

  const parts: string[] = [];
  if (ctx.carrying.length) parts.push(`Carrying today: ${ctx.carrying.map(labelFor).join(", ")}.`);
  if (ctx.customFocus.length) parts.push(`Ongoing focus areas: ${ctx.customFocus.join(", ")}.`);
  if (ctx.customText) parts.push(`In their own words: "${ctx.customText.slice(0, 200)}".`);
  if (ctx.focusTheme) parts.push(`Today's focus theme: ${ctx.focusTheme}.`);
  if (typeof ctx.mood === "number") parts.push(`Latest mood (1-10): ${ctx.mood}.`);
  if (ctx.feelingTags.length) parts.push(`Recent feeling tags: ${ctx.feelingTags.slice(0, 6).join(", ")}.`);
  if (ctx.recentReflection) parts.push(`Last reflection: "${ctx.recentReflection.slice(0, 200)}".`);
  if (ctx.worsening) parts.push(`Wellbeing dimension trending down: ${ctx.worsening.replace(/_/g, " ")}.`);
  if (ctx.dominantThemes.length) parts.push(`Recurring themes: ${ctx.dominantThemes.slice(0, 4).join(", ")}.`);

  if (!parts.length) return null;

  const system = `You write ONE short daily reflection for a mental health app.
Rules:
- 12-24 words, ONE sentence.
- Second person ("you"/"your"), present tense, warm and grounded.
- Speak directly to what the person is facing right now, using their context.
- Plain English. No clinical jargon, no hashtags, no emojis, no quotation marks.
- No advice, no "you should", no imperatives like "try", "do", "practice".
- Never a generic motivational quote (nothing like "the journey of a thousand miles").
- Never mention the app, therapist, or any tool.
Return ONLY the sentence text, nothing else.${ctx.tone}${buildLanguageInstruction(ctx.language)}`;

  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: parts.join("\n") },
        ],
        temperature: 0.7,
      }),
    });
    if (!res.ok) {
      console.warn("daily-reflection gateway", res.status);
      return null;
    }
    const data = await res.json();
    let text: string = data?.choices?.[0]?.message?.content ?? "";
    text = text.trim().replace(/^["'“”]+|["'“”]+$/g, "").trim();
    if (!text || text.length < 8 || text.length > 260) return null;
    return text;
  } catch (e) {
    console.warn("daily-reflection llm failed", e);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const { data: userData, error: userErr } = await verifyJwt(req.headers.get("Authorization"));
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;

    let language: string | null = null;
    try {
      const body = await req.json();
      language = typeof body?.language === "string" ? body.language : null;
    } catch {
      // No body (or invalid JSON) — fall back to English, same as before.
    }

    const gdrIp = ipPrefixFromRequest(req);
    const gdrRlUser = await checkRateLimit(`generate-daily-reflection:user:${user.id}`, 20, 60);
    const gdrRlIp = await checkRateLimit(`generate-daily-reflection:ip:${gdrIp}`, 60, 60);
    if (!gdrRlUser.allowed || !gdrRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE);

    const gdrConsentDenied = await requireAiConsent(admin, user.id, "personalization", corsHeaders);
    if (gdrConsentDenied) return gdrConsentDenied;

    const [profileRes, checkinRes, focusRes, dimRes, intelRes] = await Promise.all([
      admin.from("profiles").select("life_experiences, custom_focus_areas, pronouns, tone_preferences").eq("id", user.id).maybeSingle(),
      admin.from("check_ins").select("mood_int, feeling_tags, reflection_text, created_at")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      admin.from("daily_focus").select("category, prompt").eq("user_id", user.id)
        .order("focus_date", { ascending: false }).limit(1).maybeSingle(),
      admin.from("wellbeing_dimensions").select("dimension, direction, status_score, updated_at")
        .eq("user_id", user.id).order("updated_at", { ascending: false }).limit(10),
      admin.from("user_intelligence_profile").select("dominant_tags_30d")
        .eq("user_id", user.id).maybeSingle(),
    ]);

    const profile = profileRes.data as any;
    const checkin = checkinRes.data as any;
    const focus = focusRes.data as any;
    const dims = (dimRes.data as any[]) ?? [];
    const intel = intelRes.data as any;

    const carrying: string[] = Array.isArray(profile?.life_experiences) ? profile.life_experiences : [];
    const customFocus: string[] = Array.isArray(profile?.custom_focus_areas) ? profile.custom_focus_areas : [];
    const mood: number | null = typeof checkin?.mood_int === "number" ? checkin.mood_int : null;
    const feelingTags: string[] = Array.isArray(checkin?.feeling_tags) ? checkin.feeling_tags : [];
    const recentReflection: string | null = typeof checkin?.reflection_text === "string" ? checkin.reflection_text : null;
    const focusTheme: string | null = focus?.category ?? null;
    const customText: string | null = focus?.prompt ?? null;

    const worseningDim = dims.find((d) => d?.direction === "worsening")?.dimension ?? null;
    const dominantThemes: string[] = Array.isArray(intel?.dominant_tags_30d)
      ? intel.dominant_tags_30d.map((t: any) => t?.tag).filter((t: unknown): t is string => typeof t === "string")
      : [];

    const ctx = {
      carrying,
      customFocus,
      customText,
      mood,
      feelingTags,
      recentReflection,
      focusTheme,
      worsening: worseningDim,
      dominantThemes,
      tone: buildTonePrompt(profile),
      language,
    };

    const llm = await llmReflection(ctx);
    const reflection = llm ?? fallbackReflection(ctx);

    return new Response(
      JSON.stringify({ reflection, source: llm ? "ai" : "fallback" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("generate-daily-reflection error", e);
    return new Response(
      JSON.stringify({
        reflection: "Whatever today holds, showing up for yourself in small ways is enough.",
        source: "error_fallback",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
