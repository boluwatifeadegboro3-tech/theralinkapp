// Personalize the rule-based check in next-step plan using the user's own words.
// Keeps routes/tools/timing fixed; only rewrites `title` and `detail`.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const WATCHDOG_MS = 6000;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { theme, steps, signals } = body || {};
    if (!Array.isArray(steps) || steps.length === 0) {
      return new Response(JSON.stringify({ theme, steps: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ theme, steps }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const openingText = String(signals?.openingText ?? "").slice(0, 800);
    const oneSentence = String(signals?.oneSentence ?? "").slice(0, 400);
    const moodWords = Array.isArray(signals?.moodWords) ? signals.moodWords.slice(0, 4) : [];
    const bodyZones = Array.isArray(signals?.bodyZones) ? signals.bodyZones.slice(0, 4) : [];
    const moodInt = signals?.moodInt ?? null;
    const stressInt = signals?.stressInt ?? null;

    const sys = `You are Theralink, a calm clinical voice writing 2-3 next-step cards a user sees right after their check in.
You will receive a JSON object with:
- "theme": short overall theme
- "steps": an array of cards, each with id, when, title, detail, cta, route, tool
- "signals": the user's check in (their own words, mood words, body zones, mood and stress scores).
Return ONLY JSON with the same shape: { "theme": string, "steps": [...] }.
Rules:
- Keep every "id", "cta", "route", "tool", "when" EXACTLY as given. Only rewrite "title" and "detail".
- Title: under 7 words, verb-led, plain English, no hyphens.
- Detail: ONE sentence, under 22 words, written like a calm therapist who just read the check in. Reference what the user actually said when it fits. never invent facts. No emojis. No hype. No questions.
- "theme" may be rewritten in under 6 words.
- If you cannot personalize a card, keep its original title/detail.
- Return strictly valid JSON, no markdown, no commentary.`;

    const userPayload = {
      theme,
      steps,
      signals: { openingText, oneSentence, moodWords, bodyZones, moodInt, stressInt },
    };

    const controller = new AbortController();
    const watchdog = setTimeout(() => controller.abort(), WATCHDOG_MS);

    let personalized: any = null;
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-lite",
          messages: [
            { role: "system", content: sys },
            { role: "user", content: JSON.stringify(userPayload) },
          ],
          response_format: { type: "json_object" },
          max_tokens: 400,
          stream: false,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data.choices?.[0]?.message?.content ?? "";
        try { personalized = JSON.parse(raw.replace(/```\n\njson\n?|\n?```/g, "").trim()); }
        catch { personalized = null; }
      }
    } catch (e) {
      console.warn("personalize watchdog/error", e);
    } finally {
      clearTimeout(watchdog);
    }

    // Merge: preserve original fixed fields, swap in personalized title/detail.
    const byId = new Map<string, any>();
    if (personalized && Array.isArray(personalized.steps)) {
      for (const s of personalized.steps) if (s?.id) byId.set(s.id, s);
    }
    const merged = (steps as any[]).map((s) => {
      const p = byId.get(s.id);
      return {
        ...s,
        title: typeof p?.title === "string" && p.title.trim() ? p.title.trim() : s.title,
        detail: typeof p?.detail === "string" && p.detail.trim() ? p.detail.trim() : s.detail,
      };
    });
    const themeOut =
      personalized && typeof personalized.theme === "string" && personalized.theme.trim()
        ? personalized.theme.trim() : theme;

    return new Response(JSON.stringify({ theme: themeOut, steps: merged }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("personalize-checkin-next-steps fatal", e);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
