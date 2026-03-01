import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Take last 6 messages for analysis
    const recentMessages = (messages || []).slice(-6);

    const systemPrompt = `You are an emotional analysis assistant. Analyze the conversation and return ONLY a JSON object with no markdown or extra text.
Analyze the user's emotional state based on their messages.
Return this exact JSON structure:
{
  "primaryEmotion": "string (e.g. anxious, sad, overwhelmed, hopeful, neutral)",
  "intensity": number (1-10, where 10 is most intense),
  "suggestions": ["string", "string", "string"] (2-3 concrete app actions the user could take),
  "shouldEscalate": boolean (true only if user shows persistent distress, hopelessness, crisis language, or mentions self-harm),
  "escalationReason": "string or null"
}

For suggestions, use ONLY these options:
- "Practice a grounding skill"
- "Log how you're feeling"  
- "Try a breathing exercise"
- "Write about it in your journal"
- "Explore coping strategies"
- "Take a moment to calm down"

Be conservative with shouldEscalate - only true for genuine crisis indicators.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Analyze this conversation:\n${recentMessages.map((m: any) => `${m.role}: ${m.content}`).join("\n")}`,
          },
        ],
        stream: false,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    let analysis;
    try {
      // Strip any markdown code fences if present
      const cleaned = rawContent.replace(/```json\n?|\n?```/g, "").trim();
      analysis = JSON.parse(cleaned);
    } catch {
      // Fallback if parsing fails
      analysis = {
        primaryEmotion: "neutral",
        intensity: 5,
        suggestions: ["Log how you're feeling", "Try a breathing exercise"],
        shouldEscalate: false,
        escalationReason: null,
      };
    }

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Analyze conversation error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
