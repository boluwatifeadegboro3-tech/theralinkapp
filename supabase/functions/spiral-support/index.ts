import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Input validation constants
const MAX_CONCERN_LENGTH = 2000; // Max chars for concern text
const MAX_TECHNIQUE_LENGTH = 50; // Max chars for technique name

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Parse request body
    const { concern, technique } = await req.json();

    // Input validation - defense in depth
    if (concern !== undefined && concern !== null) {
      if (typeof concern !== 'string') {
        return new Response(JSON.stringify({ error: "Invalid concern format" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (concern.length > MAX_CONCERN_LENGTH) {
        return new Response(JSON.stringify({ error: "Concern text exceeds maximum length (2000 characters)" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    
    if (technique !== undefined && technique !== null) {
      if (typeof technique !== 'string' || technique.length > MAX_TECHNIQUE_LENGTH) {
        return new Response(JSON.stringify({ error: "Invalid technique parameter" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Get user context
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData } = await verifyJwt(req.headers.get('Authorization'));
    if (!userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Per-user + per-IP rate limit
    const ssIp = ipPrefixFromRequest(req);
    const ssRlUser = await checkRateLimit(`spiral-support:user:${userData.user.id}`, 20, 60);
    const ssRlIp = await checkRateLimit(`spiral-support:ip:${ssIp}`, 60, 60);
    if (!ssRlUser.allowed || !ssRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(ssRlUser.retryAfter, ssRlIp.retryAfter)),
        },
      });
    }

    // Daily per-user ceiling. Spiral support is unlimited for genuine crisis
    // use (no per-day cap in the UI), but the per-minute window above is not
    // itself a cost control against a script sustaining it 24/7 — this bounds
    // worst-case spend without ever affecting a real person's crisis flow.
    const ssRlDaily = await checkRateLimit(`spiral-support:daily:${userData.user.id}`, 100, 86400);
    if (!ssRlDaily.allowed) {
      return new Response(JSON.stringify({ error: "Daily limit reached. Please try again tomorrow, or reach a crisis line if you need help right now." }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(ssRlDaily.retryAfter),
        },
      });
    }

    // Response is always the fixed {insight, steps, technique,
    // encouragement} shape with no "declined" marker the caller checks, so
    // a declined consent resolves through the same deterministic fallback
    // used when the AI gateway errors below. There is no keyword/crisis
    // short-circuit in this function to protect - spiral-support only runs
    // after the user already completed a regulation exercise.
    const consent = await getAiConsent(supabaseClient, userData.user.id);
    if (!consentAllows(consent, "ai")) {
      return new Response(JSON.stringify({
        insight: "You paused when your mind was racing. That takes real strength. Whatever is weighing on you, you've already proven you can handle it.",
        steps: [
          { step: 1, title: "Stay grounded", instruction: "Keep your feet pressed to the floor for another moment." },
          { step: 2, title: "Soften", instruction: "Let your shoulders drop and unclench your jaw." },
          { step: 3, title: "Breathe once more", instruction: "One more slow breath before you move on." }
        ],
        technique: null,
        encouragement: "You interrupted the spiral. That's not nothing.that's everything. Take your time."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const TECHNIQUES: Record<string, string> = {
      breathing: 'breathing', grounding: 'grounding', 'body-scan': 'body scan', body_scan: 'body scan',
      '54321': '5-4-3-2-1 grounding', tipp: 'TIPP', cold: 'cold reset', countdown: 'countdown',
    };
    const safeTechnique = (typeof technique === 'string' && TECHNIQUES[technique.trim().toLowerCase()]) || 'breathing/grounding';
    const systemPrompt = `You are a crisis-trained companion helping someone who just completed a spiral interruption exercise. They have already done ${safeTechnique} work.

CONTEXT: The user was spiraling and has just completed a forced regulation technique. Their nervous system is settling. They shared what was on their mind.

Your role:
1. Validate their specific concern with deep empathy (not generic platitudes)
2. Provide 2-3 SHORT, specific next steps they can do right now
3. Connect their concern to the regulation work they just did
4. Offer a technique suggestion ONLY if highly relevant

IMPORTANT GUIDELINES:
- Keep responses SHORT - they are still recovering
- No advice or problem-solving - just support and validation
- Acknowledge the courage it took to pause and breathe
- Focus on present moment, not the future
- Use warm, compassionate language
- Never minimize their experience

Available techniques to suggest (only if highly relevant):
- breathing: 4-7-8 Breathing - for continued anxiety
- grounding: 5-4-3-2-1 Grounding - for racing thoughts
- body-scan: Body Scan - for physical tension
- box-breathing: Box Breathing - for overwhelm
- bilateral: Bilateral Tapping - for emotional processing

Respond with ONLY valid JSON in this exact format:
{
  "insight": "1-2 sentences validating their SPECIFIC concern with empathy",
  "steps": [
    { "step": 1, "title": "Short title (2-4 words)", "instruction": "Brief, doable now (1 sentence)" }
  ],
  "technique": "Optional: one of breathing, grounding, body-scan, box-breathing, bilateral - ONLY if highly relevant, otherwise null",
  "encouragement": "Warm closing that references their spiral recovery and their courage (1-2 sentences)"
}`;

    const userPrompt = concern 
      ? `The person shared: "${concern}"\n\nThey just completed a ${technique || 'regulation'} exercise and their nervous system is settling.`
      : `The person completed a ${technique || 'regulation'} exercise but chose not to share what was on their mind. Provide gentle, general support.`;

    console.log("Calling AI for spiral support with concern:", concern?.substring(0, 50));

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
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Return fallback response
      return new Response(JSON.stringify({
        insight: "You paused when your mind was racing. That takes real strength. Whatever is weighing on you, you've already proven you can handle it.",
        steps: [
          { step: 1, title: "Stay grounded", instruction: "Keep your feet pressed to the floor for another moment." },
          { step: 2, title: "Soften", instruction: "Let your shoulders drop and unclench your jaw." },
          { step: 3, title: "Breathe once more", instruction: "One more slow breath before you move on." }
        ],
        technique: null,
        encouragement: "You interrupted the spiral. That's not nothing.that's everything. Take your time."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = aiData.choices?.[0]?.message?.content || '';
    
    console.log("AI response content:", content.substring(0, 200));

    try {
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Validate required fields
        if (!parsed.insight || !parsed.steps || !Array.isArray(parsed.steps)) {
          throw new Error('Invalid response structure');
        }

        return new Response(JSON.stringify({
          insight: parsed.insight,
          steps: parsed.steps.slice(0, 3), // Max 3 steps
          technique: parsed.technique || null,
          encouragement: parsed.encouragement || "You've done the hard part. Take your time."
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error("Parse error:", parseError);
      
      // Return fallback response
      return new Response(JSON.stringify({
        insight: "You paused when your mind was racing. That takes real strength.",
        steps: [
          { step: 1, title: "Stay here", instruction: "Keep your feet grounded for another moment." },
          { step: 2, title: "Release tension", instruction: "Let your shoulders drop and soften your jaw." },
          { step: 3, title: "One more breath", instruction: "Take one more slow breath before moving on." }
        ],
        technique: null,
        encouragement: "You interrupted the spiral. That's not nothing.that's everything."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
