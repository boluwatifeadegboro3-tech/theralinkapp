import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authenticated user (verify JWT signature server-side).
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    // Per-user + per-IP rate limit to protect AI credits.
    const ipPrefix = ipPrefixFromRequest(req);
    const rl = await checkRateLimit(`analyze-conv:${userId}:${ipPrefix}`, 20, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Retry-After": String(rl.retryAfter),
        },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // authClient above has no RLS-authenticated session, so the consent
    // read needs its own service-role client. This function's response is
    // always the fixed {primaryEmotion, intensity, suggestions,
    // shouldEscalate, escalationReason} shape with no "declined" marker
    // checked by the caller, so a declined consent resolves through the
    // same neutral fallback used when the AI reply fails to parse.
    const admin = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const consent = await getAiConsent(admin, userId);
    if (!consentAllows(consent, "personalization")) {
      return new Response(
        JSON.stringify({
          primaryEmotion: "neutral",
          intensity: 5,
          suggestions: ["Log how you're feeling", "Try a breathing exercise"],
          shouldEscalate: false,
          escalationReason: null,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { messages } = await req.json();

    // Validate payload. prevent oversized inputs.
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages must be an array" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (messages.length > 50) {
      return new Response(JSON.stringify({ error: "Too many messages" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    for (const m of messages) {
      if (
        !m ||
        typeof m !== "object" ||
        typeof m.role !== "string" ||
        typeof m.content !== "string" ||
        m.content.length > 4000
      ) {
        return new Response(JSON.stringify({ error: "Invalid message format" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Take last 6 messages for analysis
    const recentMessages = messages.slice(-6);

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
      // Background analysis: the chat simply skips it when the AI service
      // is unavailable (the browser ignores any reply carrying "error").
      console.error("Analyze conversation gateway error:", response.status);
      return new Response(JSON.stringify({ error: "analysis_unavailable" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  }
});
