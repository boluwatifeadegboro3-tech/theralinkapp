import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RequestBody {
  goals: string[];
  struggles: string[];
  moodTrend: 'improving' | 'declining' | 'stable';
  weeklyStats: {
    checkInCount: number;
    prevWeekCount: number;
    skillPracticeCount: number;
    completedModules: number;
  } | null;
  language?: string | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[GENERATE-FOCUS-INSIGHT] Authenticated user:", userData.user.id);

    // Per-user rate limit (AI gateway)
    const gfiIp = ipPrefixFromRequest(req);
    const gfiRlUser = await checkRateLimit(`generate-focus-insight:user:${userData.user.id}`, 10, 60);
    const gfiRlIp = await checkRateLimit(`generate-focus-insight:ip:${gfiIp}`, 30, 60);
    if (!gfiRlUser.allowed || !gfiRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(gfiRlUser.retryAfter, gfiRlIp.retryAfter)),
        },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Response is always the fixed {observation, suggestion} shape with no
    // "declined" marker the caller checks, so a declined consent is routed
    // through the same catch-block fallback used for any other AI failure.
    const consent = await getAiConsent(supabaseClient, userData.user.id);
    if (!consentAllows(consent, "personalization")) {
      throw new Error("ai_consent_disabled");
    }

    const body: RequestBody = await req.json();
    const { goals, struggles, moodTrend, weeklyStats, language } = body;

    const systemPrompt = `You are a supportive mental wellness assistant providing brief, personalized insights.

Generate a short observation and actionable suggestion based on the user's data.

Rules:
- Keep observations to 1 sentence (under 20 words)
- Keep suggestions to 1 sentence (under 25 words)
- Be warm and encouraging, not clinical
- Focus on small, achievable actions
- If mood is declining, be extra supportive
- Reference their specific goals when possible

Respond with ONLY valid JSON:
{
  "observation": "Brief observation about their progress or patterns",
  "suggestion": "One specific, actionable thing they can do"
}${buildLanguageInstruction(language)}`;

    const userPrompt = `User data:
- Goals: ${goals.length > 0 ? goals.join(', ') : 'not set'}
- Struggles: ${struggles.length > 0 ? struggles.join(', ') : 'none detected'}
- Mood trend: ${moodTrend}
- This week: ${weeklyStats?.checkInCount || 0} check-ins, ${weeklyStats?.skillPracticeCount || 0} skill practices
- Last week: ${weeklyStats?.prevWeekCount || 0} check-ins
- Modules completed this week: ${weeklyStats?.completedModules || 0}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error("AI request failed");
    }

    const aiData = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = aiData.choices?.[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return new Response(JSON.stringify({
        observation: parsed.observation || "You're making progress with your wellness journey.",
        suggestion: parsed.suggestion || "Keep building on your daily practice.",
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error("Invalid AI response");
  } catch (error: unknown) {
    console.error("Error:", error);
    // Return fallback insight
    return new Response(JSON.stringify({
      observation: "You're building awareness through regular engagement.",
      suggestion: "Small consistent actions lead to lasting change.",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
