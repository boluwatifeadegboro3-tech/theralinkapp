import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Input validation constants
const MAX_PROBLEM_LENGTH = 2000; // Max chars for problem text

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

    // Parse request body with input validation
    let problem = "";
    try {
      const body = await req.json();
      problem = body.problem || "";
      
      // Input validation - defense in depth
      if (typeof problem !== 'string') {
        return new Response(JSON.stringify({ error: "Invalid problem format" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (problem.length > MAX_PROBLEM_LENGTH) {
        return new Response(JSON.stringify({ error: "Problem text exceeds maximum length (2000 characters)" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } catch {
      // No body or invalid JSON - will use check-in data instead
    }

    // Get user's recent check-in data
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

    // Per-user rate limit (AI gateway)
    const recIp = ipPrefixFromRequest(req);
    const recRlUser = await checkRateLimit(`recommend-regulation:user:${userData.user.id}`, 15, 60);
    const recRlIp = await checkRateLimit(`recommend-regulation:ip:${recIp}`, 40, 60);
    if (!recRlUser.allowed || !recRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(recRlUser.retryAfter, recRlIp.retryAfter)),
        },
      });
    }

    // This sends the person's own typed "problem" text plus mood/stress/
    // coping-pattern context to the AI gateway, same as the sibling
    // personalization functions (post-checkin-reflection, generate-focus-insight)
    // already gate on ai_personalization_enabled -- this one was missing that
    // check. On decline, degrade to the same static fallback already used
    // below for an AI gateway failure, rather than a differently-shaped
    // response the caller doesn't expect.
    const regConsent = await getAiConsent(supabaseClient, userData.user.id);
    if (!consentAllows(regConsent, "personalization")) {
      return new Response(JSON.stringify({
        insight: "I can see you're going through something difficult right now. That's okay - let's work through this together.",
        steps: [
          { step: 1, title: "Pause", instruction: "Take a moment to acknowledge that you're seeking help - that takes courage.", duration: "10 seconds" },
          { step: 2, title: "Ground yourself", instruction: "Feel your feet on the floor. Press them down gently.", duration: "15 seconds" },
          { step: 3, title: "Breathe slowly", instruction: "Take one slow breath in through your nose, and let it out through your mouth.", duration: "30 seconds" },
          { step: 4, title: "Notice your surroundings", instruction: "Look around and name 3 things you can see right now.", duration: "30 seconds" }
        ],
        technique: "breathing",
        encouragement: "You're doing great by taking this step. Each breath brings you closer to feeling more regulated."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get recent check-ins for additional context
    const { data: checkIns } = await supabaseClient
      .from('check_ins')
      .select('mood_int, stress_int, feeling_tags, created_at')
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })
      .limit(3);

    // Get user profile for additional context
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('support_goals, coping_patterns')
      .eq('id', userData.user.id)
      .single();

    // Build context from check-ins
    let contextInfo = "";
    if (checkIns && checkIns.length > 0) {
      const latest = checkIns[0];
      // The most recent row can be a Moment reflection with no mood/stress
      // recorded, unlike an ordinary check-in -- state each only when it
      // was actually recorded, rather than render the literal text "null".
      const stats = [
        typeof latest.mood_int === 'number' ? `Mood ${latest.mood_int}/10` : null,
        typeof latest.stress_int === 'number' ? `Stress ${latest.stress_int}/10` : null,
      ].filter(Boolean).join(', ');
      contextInfo = stats ? `Recent emotional state: ${stats}` : '';
      if (latest.feeling_tags && latest.feeling_tags.length > 0) {
        contextInfo += contextInfo ? `, feeling ${latest.feeling_tags.join(', ')}` : `Recent feelings: ${latest.feeling_tags.join(', ')}`;
      }
    }

    if (profile?.coping_patterns && profile.coping_patterns.length > 0) {
      contextInfo += `\nTheir coping patterns: ${profile.coping_patterns.join(', ')}`;
    }

    const systemPrompt = `You are a compassionate mental health support companion helping someone regulate their emotions in real-time. 

Your role is to:
1. Validate their experience with empathy
2. Provide 3-5 concrete, actionable calming steps tailored to their specific situation
3. Suggest a guided technique if appropriate (breathing, grounding, body-scan, box-breathing, or bilateral)

Available guided techniques to recommend:
- breathing: 4-7-8 Breathing - for tension and everyday anxiety
- grounding: 5-4-3-2-1 Grounding - for racing thoughts, dissociation
- body-scan: Body Scan - for tension, numbness, physical stress
- box-breathing: Box Breathing - for anger, frustration
- bilateral: Bilateral Tapping - for sadness, emotional processing

For panic or a racing heart, leave the technique out and never suggest holding the breath: suggest letting the feelings be there, breathing gently, and staying where they are if it is safe. Pain or tightness in the chest, fainting, or trouble breathing that is new or does not ease needs medical help: say so first.

Respond with ONLY valid JSON in this exact format:
{
  "insight": "A brief, validating statement acknowledging their experience (1-2 sentences)",
  "steps": [
    {
      "step": 1,
      "title": "Short title",
      "instruction": "Clear, specific instruction they can do right now",
      "duration": "Optional timing like '30 seconds' or '2 minutes'"
    }
  ],
  "technique": "Optional: one of breathing, grounding, body-scan, box-breathing, bilateral - only if relevant",
  "encouragement": "A warm, supportive closing message (1 sentence)"
}

Keep instructions simple, specific, and doable in the moment. Focus on what they CAN control right now.`;

    const userPrompt = problem 
      ? `The person says: "${problem}"${contextInfo ? `\n\nAdditional context:\n${contextInfo}` : ''}`
      : contextInfo 
        ? `Based on their recent check-in data:\n${contextInfo}\n\nProvide general calming support.`
        : "Provide general calming support for someone feeling overwhelmed.";

    console.log("AI request initiated", { problemLength: problem.length });

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-5-mini",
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
        insight: "I can see you're going through something difficult right now. That's okay - let's work through this together.",
        steps: [
          { step: 1, title: "Pause", instruction: "Take a moment to acknowledge that you're seeking help - that takes courage.", duration: "10 seconds" },
          { step: 2, title: "Ground yourself", instruction: "Feel your feet on the floor. Press them down gently.", duration: "15 seconds" },
          { step: 3, title: "Breathe slowly", instruction: "Take one slow breath in through your nose, and let it out through your mouth.", duration: "30 seconds" },
          { step: 4, title: "Notice your surroundings", instruction: "Look around and name 3 things you can see right now.", duration: "30 seconds" }
        ],
        technique: "breathing",
        encouragement: "You're doing great by taking this step. Each breath brings you closer to feeling more regulated."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = aiData.choices?.[0]?.message?.content || '';
    
    console.log("AI responded", { length: content.length });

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
          steps: parsed.steps,
          technique: parsed.technique || null,
          encouragement: parsed.encouragement || "You're doing great. Take it one moment at a time."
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
        insight: "I hear you. Let's take a moment to help you feel more grounded.",
        steps: [
          { step: 1, title: "Stop and breathe", instruction: "Right where you are, take one deep breath in through your nose.", duration: "5 seconds" },
          { step: 2, title: "Release tension", instruction: "Drop your shoulders away from your ears. Unclench your jaw.", duration: "10 seconds" },
          { step: 3, title: "Ground yourself", instruction: "Press your feet firmly into the floor. Feel the solid ground beneath you.", duration: "15 seconds" },
          { step: 4, title: "Slow exhale", instruction: "Breathe out slowly through your mouth, like you're blowing through a straw.", duration: "10 seconds" },
          { step: 5, title: "Repeat", instruction: "Take two more slow breaths, focusing only on the sensation of breathing.", duration: "30 seconds" }
        ],
        technique: "breathing",
        encouragement: "You've taken an important step by reaching out. Each breath helps your nervous system settle."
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
