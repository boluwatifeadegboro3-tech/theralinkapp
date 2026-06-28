// Edge function: reflect-on-checkin
// Takes the user's just-completed check-in answers and returns a short
// 2-3 sentence Cormorant-style reflection that mirrors what they said.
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

function fallback(b: Body): string {
  const moods = (b.mood_words || []).map((m) => m.toLowerCase());
  if (moods.includes("heavy") || moods.includes("raw")) {
    return "You arrived with weight today. Naming it is already a small act of care. Let this evening be a little softer.";
  }
  if (moods.includes("lighter") || moods.includes("grateful")) {
    return "Something shifted today — that is worth noticing. Try to stay with the lightness for a moment longer.";
  }
  if (moods.includes("anxious") || moods.includes("restless")) {
    return "The worry is real, and so is the fact that you stopped to look at it. That counts. Slow your next breath.";
  }
  return "Thank you for showing up to this. Even a small check in counts. Your day has been seen.";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = (await req.json()) as Body;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ reflection: fallback(body) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const system = `You are Theralink reflecting back to the user what they just shared in a daily check-in.
RULES (strict):
- 2 to 3 sentences. Never more. Under 60 words total.
- Cormorant Garamond italic style — quiet, plain, grounded English. No clinical jargon.
- Mirror what they actually said. Reference their mood words, body sensations, and the one-sentence answer specifically.
- Acknowledge their life_context if relevant, but do NOT diagnose, fix, or offer advice.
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

    const json = await resp.json();
    const raw = json?.choices?.[0]?.message?.content;
    let parsed: any = null;
    try { parsed = typeof raw === "string" ? JSON.parse(raw) : raw; } catch { /* ignore */ }
    const text = typeof parsed?.reflection === "string" ? parsed.reflection.trim() : "";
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
