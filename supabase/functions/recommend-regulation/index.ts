import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

    // Get user's recent check-in data
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData } = await supabaseClient.auth.getUser();
    if (!userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get recent check-ins
    const { data: checkIns } = await supabaseClient
      .from('check_ins')
      .select('mood_int, stress_int, feeling_tags, created_at')
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })
      .limit(3);

    const techniques = [
      { id: 'breathing', name: '4-7-8 Breathing', description: 'Activates parasympathetic nervous system, slowing heart rate and calming panic.' },
      { id: 'grounding', name: '5-4-3-2-1 Grounding', description: 'Engage your senses to interrupt thought spirals and bring you back to the present moment.' },
      { id: 'body-scan', name: 'Body Scan', description: 'Gently reconnect with your body through progressive awareness and release tension.' },
      { id: 'box-breathing', name: 'Box Breathing', description: 'Equal-count breathing helps regulate the nervous system and create space between stimulus and response.' },
      { id: 'bilateral', name: 'Bilateral Tapping (Butterfly Hug)', description: 'Gentle tapping helps process emotions and provides self-soothing.' },
    ];

    let recommendation;

    if (!checkIns || checkIns.length === 0) {
      // No check-in data - default to breathing
      recommendation = {
        technique: techniques[0],
        reason: "Let's start with a calming breathing exercise to help you feel grounded.",
        confidence: 'low'
      };
    } else {
      const latest = checkIns[0];
      const mood = latest.mood_int;
      const stress = latest.stress_int;
      const tags = latest.feeling_tags || [];

      // Use AI to analyze and recommend
      const systemPrompt = `You are a therapeutic regulation technique recommender. Based on a user's emotional state, recommend the BEST technique from the available options.

Available techniques:
1. breathing - 4-7-8 Breathing: Best for panic, anxiety, high stress
2. grounding - 5-4-3-2-1 Grounding: Best for racing thoughts, dissociation, feeling disconnected
3. body-scan - Body Scan: Best for numbness, tension, feeling unfocused
4. box-breathing - Box Breathing: Best for anger, frustration, needing control
5. bilateral - Bilateral Tapping: Best for sadness, emotional processing, grief

Respond with ONLY valid JSON:
{
  "technique_id": "one of: breathing, grounding, body-scan, box-breathing, bilateral",
  "reason": "A brief, empathetic explanation of why this technique will help (1-2 sentences)",
  "insight": "A personalized observation about their emotional pattern (optional, 1 sentence)"
}`;

      const userPrompt = `User's current state:
- Mood: ${mood}/10 (10 is best)
- Stress: ${stress}/10 (10 is most stressed)
- Feeling tags: ${tags.length > 0 ? tags.join(', ') : 'none selected'}

Recommend the best regulation technique.`;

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
        // Fallback to rule-based recommendation
        let techniqueId = 'breathing';
        let reason = 'Start with calming breaths to regulate your nervous system.';

        if (stress >= 7 || tags.some((t: string) => ['anxious', 'panicked', 'overwhelmed'].includes(t.toLowerCase()))) {
          techniqueId = 'breathing';
          reason = 'Your stress is elevated. Deep breathing will activate your calm response.';
        } else if (tags.some((t: string) => ['racing thoughts', 'unfocused', 'scattered'].includes(t.toLowerCase()))) {
          techniqueId = 'grounding';
          reason = 'Grounding will help anchor you to the present moment.';
        } else if (mood <= 3 || tags.some((t: string) => ['sad', 'low', 'down'].includes(t.toLowerCase()))) {
          techniqueId = 'bilateral';
          reason = 'Gentle self-soothing can help when you\'re feeling low.';
        } else if (tags.some((t: string) => ['angry', 'frustrated', 'irritated'].includes(t.toLowerCase()))) {
          techniqueId = 'box-breathing';
          reason = 'Structured breathing creates space between feelings and reactions.';
        } else if (tags.some((t: string) => ['numb', 'disconnected', 'empty'].includes(t.toLowerCase()))) {
          techniqueId = 'body-scan';
          reason = 'Reconnecting with your body can help you feel more present.';
        }

        const technique = techniques.find((t: { id: string }) => t.id === techniqueId) || techniques[0];
        recommendation = { technique, reason, confidence: 'medium' };
      } else {
        const aiData = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
        const content = aiData.choices?.[0]?.message?.content || '';
        
        try {
          // Extract JSON from response
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            const technique = techniques.find((t: { id: string }) => t.id === parsed.technique_id) || techniques[0];
            recommendation = {
              technique,
              reason: parsed.reason || 'This technique will help you feel more regulated.',
              insight: parsed.insight,
              confidence: 'high'
            };
          } else {
            throw new Error('No JSON found');
          }
        } catch {
          // Fallback
          recommendation = {
            technique: techniques[0],
            reason: 'Based on your recent state, breathing exercises can help restore calm.',
            confidence: 'medium'
          };
        }
      }
    }

    return new Response(JSON.stringify(recommendation), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
