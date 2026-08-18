// Edge function: reflect-on-checkin
// Takes the user's just-completed check-in answers and returns a short
// 2-3 sentence Cormorant-style reflection that mirrors what they said.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Body {
  opening_question?: string;
  opening_answer?: string;
  mood_words?: string[];
  body_zones?: string[];
  one_sentence?: string;
  time_band?: string;
  life_context?: string[];
}

/** Strips HTML tags and markdown emphasis the model sometimes adds. */
function stripMarkup(input: string): string {
  return input
    .replace(/```[a-zA-Z]*\n?/g, "")
    .replace(/`/g, "")
    .replace(/<\/?[a-zA-Z][^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\*\*|__/g, "")
    .replace(/(^|\s)[*_]([^*_\n]+)[*_](?=\s|$|[.,!?])/g, "$1$2")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

const cap = (s: unknown, n: number) => (typeof s === "string" ? s.slice(0, n) : "");
const capArr = (a: unknown, itemMax: number, listMax: number) =>
  Array.isArray(a) ? a.slice(0, listMax).map((x) => cap(x, itemMax)).filter(Boolean) : [];

function sanitize(body: any): Body {
  return {
    opening_question: cap(body?.opening_question, 300),
    opening_answer: cap(body?.opening_answer, 1000),
    mood_words: capArr(body?.mood_words, 40, 20),
    body_zones: capArr(body?.body_zones, 40, 20),
    one_sentence: cap(body?.one_sentence, 500),
    time_band: cap(body?.time_band, 40),
    life_context: capArr(body?.life_context, 60, 20),
  };
}

function fallback(b: Body): string {
  const moods = (b.mood_words || []).map((m) => m.toLowerCase());
  if (moods.includes("heavy") || moods.includes("raw")) {
    return "You arrived with weight today. Naming it is already a small act of care. Let this evening be a little softer.";
  }
  if (moods.includes("lighter") || moods.includes("grateful")) {
    return "Something shifted today. that is worth noticing. Try to stay with the lightness for a moment longer.";
  }
  if (moods.includes("anxious") || moods.includes("restless")) {
    return "The worry is real, and so is the fact that you stopped to look at it. That counts. Slow your next breath.";
  }
  return "Thank you for showing up to this. Even a small check in counts. Your day has been seen.";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // Require a verified Supabase JWT — this function calls the paid AI gateway.
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.slice(7);
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } },
    );
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (claimsError || !userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Per-user + per-IP rate limits to protect AI credits.
    const ipPrefix = ipPrefixFromRequest(req);
    const rlUser = await checkRateLimit(`reflect-on-checkin:user:${userId}`, 30, 3600);
    const rlIp = await checkRateLimit(`reflect-on-checkin:ip:${ipPrefix}`, 60, 3600);
    if (!rlUser.allowed || !rlIp.allowed) {
      const retryAfter = Math.max(rlUser.retryAfter, rlIp.retryAfter);
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(retryAfter) },
      });
    }

    const raw = await req.json().catch(() => ({}));
    const body = sanitize(raw);
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ reflection: fallback(body) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const system = `You are Theralink reflecting on what the user just shared in a daily check-in. You SYNTHESISE — you do not echo their words back at them.
RULES (strict):
- 2 to 3 sentences. Never more. Under 60 words total.
- Plain text ONLY. Never output HTML tags (no <i>, <em>, <b>, <p>), markdown, asterisks, underscores or backticks. Styling is handled by the app.
- Quiet, plain, grounded English. No clinical jargon.
- Name the PATTERN: one concrete observation drawn across their mood words, body sensations and one-sentence answer (e.g. "the worry is sitting in your chest, not your thoughts").
- Name the likely DRIVER: what seems to be underneath it, inferred from life context and the one sentence. Stay tentative — "sounds like", "may be". Never assert a diagnosis.
- Say what it MEANS for them right now: one honest, non-clinical line about the shape of today.
- Do NOT repeat their words verbatim. Do NOT list their answers back to them. Do NOT fix, advise, or prescribe.
- Second person. Warm. Never cheerful. Never "I" or "we".
- No questions. No emojis. No bullet points.
Return JSON: { "reflection": "<text>" }`;

    const userPrompt = `Check-in:
Time of day: ${body.time_band ?? "unknown"}
Life context (anchor): ${(body.life_context || []).join(", ") || "(none)"}
Opening question: ${body.opening_question ?? ""}
Opening answer: ${body.opening_answer ?? ""}
Mood words: ${(body.mood_words || []).join(", ") || "(none)"}
Body zones: ${(body.body_zones || []).join(", ") || "(none)"}
One sentence: ${body.one_sentence ?? ""}

Write the reflection now. JSON only.`;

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
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!resp.ok) {
      console.error("reflect-on-checkin gateway error", resp.status, await resp.text());
      return new Response(JSON.stringify({ reflection: fallback(body) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const jsonResp = await resp.json();
    const content = jsonResp?.choices?.[0]?.message?.content;
    let parsed: any = null;
    try { parsed = typeof content === "string" ? JSON.parse(content) : content; } catch { /* ignore */ }
    const text = typeof parsed?.reflection === "string" ? stripMarkup(parsed.reflection) : "";
    return new Response(JSON.stringify({ reflection: text || fallback(body) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("reflect-on-checkin error", e);
    return new Response(JSON.stringify({ reflection: "Thank you for showing up. Even a small check in counts." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
