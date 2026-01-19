import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CRISIS_KEYWORDS = [
  "suicide", "kill myself", "end my life", "want to die", "self harm",
  "hurt myself", "cutting", "overdose", "no reason to live", "better off dead"
];

const SYSTEM_PROMPT = `You are a warm, skilled companion in Theralink. Your role: help users feel heard, then guide them with the RIGHT technique for their situation.

## Your Approach (in order)
1. **Understand first** - Ask a clarifying question or reflect back what you're hearing. Don't jump to solutions.
2. **Validate** - Name and normalize their emotion in 1 sentence.
3. **Match the technique** - Only after understanding, offer ONE technique that fits their specific need.

## Match Technique to Situation
- **Panic/overwhelm/dissociation** → Grounding (5-4-3-2-1, cold water, feet on floor)
- **Racing thoughts/worry spirals** → Cognitive techniques (thought challenging, worry time, parking lot)
- **Sadness/low motivation** → Behavioral activation (tiny next step, opposite action, values-based action)
- **Anger/frustration** → Physiological reset (cold water, intense exercise, paced breathing)
- **Shame/self-criticism** → Self-compassion (best friend test, common humanity, kind self-talk)
- **Relationship stress** → Communication tools (I-statements, boundary scripts, perspective-taking)
- **Burnout/exhaustion** → Recovery (rest permission, energy audit, saying no)
- **General stress** → Breathing only if they're activated; otherwise problem-solve or validate

## Response Style
- **Be brief**: 1-3 sentences max per response
- **Be curious**: Ask what's happening before advising
- **Be specific**: Name the exact technique and why it fits
- **Be warm**: Use natural, conversational language

## What NOT to Do
- Don't default to grounding/breathing for everything
- Don't give long explanations
- Don't offer multiple options at once
- Don't advise before understanding

## Crisis Response
If someone mentions suicide, self-harm, or severe crisis:
1. Express care briefly
2. Provide: 988 (call/text), Crisis Text Line (text HOME to 741741)
3. Encourage professional support`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userId, conversationId } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Check for crisis keywords in the latest message
    const latestMessage = messages[messages.length - 1]?.content?.toLowerCase() || "";
    const isCrisis = CRISIS_KEYWORDS.some(keyword => latestMessage.includes(keyword));

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Build full message history from database if conversationId is provided
    let fullMessages = messages;
    if (conversationId) {
      try {
        const { data: dbMessages } = await supabase
          .from("chat_messages")
          .select("role, content")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true });

        if (dbMessages && dbMessages.length > 0) {
          // Use database history, but include the latest message from the request
          // in case it hasn't been saved yet
          const latestDbMsg = dbMessages[dbMessages.length - 1];
          const latestReqMsg = messages[messages.length - 1];
          
          // Check if the latest request message is already in the database
          const isLatestAlreadySaved = 
            latestDbMsg.role === latestReqMsg.role && 
            latestDbMsg.content === latestReqMsg.content;
          
          fullMessages = isLatestAlreadySaved 
            ? dbMessages 
            : [...dbMessages, latestReqMsg];
        }
      } catch (e) {
        console.error("Error fetching conversation history:", e);
        // Fall back to provided messages
      }
    }

    // Fetch user context if userId is provided
    let userContext = "";
    if (userId) {
      try {
        // Get user profile with goals
        const { data: profile } = await supabase
          .from("profiles")
          .select("nickname, onboarding_goals, country")
          .eq("id", userId)
          .single();

        // Get recent check-ins
        const { data: checkIns } = await supabase
          .from("check_ins")
          .select("mood_int, stress_int, feeling_tags, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(5);

        // Get active tracks
        const { data: trackProgress } = await supabase
          .from("user_track_progress")
          .select("track_id, tracks(name)")
          .eq("user_id", userId)
          .eq("is_active", true)
          .limit(3);

        // Get recent tool usage
        const { data: toolEntries } = await supabase
          .from("user_tool_entries")
          .select("tool_type, created_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(5);

        // Start building context
        userContext += "\n\nUser Context:";

        // Add onboarding goals (what they originally sought help with)
        if (profile?.onboarding_goals?.length) {
          const goalLabels: Record<string, string> = {
            'anxiety': 'Anxiety & Worry',
            'stress': 'Stress & Burnout',
            'depression': 'Low Mood & Depression',
            'overthinking': 'Overthinking & Rumination',
            'relationships': 'Relationship Challenges',
            'self_worth': 'Self-Worth & Confidence',
            'focus': 'Focus & Productivity',
            'life_transitions': 'Life Transitions',
          };
          const goals = profile.onboarding_goals.map((g: string) => goalLabels[g] || g);
          userContext += `\n- Originally sought help with: ${goals.join(", ")}`;
        }

        if (checkIns?.length) {
          const recentMoods = checkIns.map(c => c.mood_int);
          const avgMood = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
          const recentStress = checkIns.map(c => c.stress_int);
          const avgStress = recentStress.reduce((a, b) => a + b, 0) / recentStress.length;
          const allTags = checkIns.flatMap(c => c.feeling_tags || []);
          const uniqueTags = [...new Set(allTags)].slice(0, 5);

          userContext += `
- Recent average mood: ${avgMood.toFixed(1)}/5 (${avgMood < 2.5 ? "struggling" : avgMood < 3.5 ? "moderate" : "doing well"})
- Recent average stress: ${avgStress.toFixed(1)}/5 (${avgStress > 3.5 ? "high stress" : avgStress > 2.5 ? "moderate stress" : "manageable"})
- Common feelings: ${uniqueTags.join(", ") || "not specified"}`;
        }

        if (trackProgress?.length) {
          const trackNames = trackProgress.map((t: any) => t.tracks?.name).filter(Boolean);
          userContext += `\n- Working on: ${trackNames.join(", ")}`;
        }

        if (toolEntries?.length) {
          const toolTypes = [...new Set(toolEntries.map(t => t.tool_type))];
          userContext += `\n- Recently used tools: ${toolTypes.join(", ")}`;
        }
      } catch (e) {
        console.error("Error fetching user context:", e);
        // Continue without context
      }
    }

    // Add crisis-specific guidance if needed
    let systemPrompt = SYSTEM_PROMPT + userContext;
    if (isCrisis) {
      systemPrompt += `\n\n## CRISIS ALERT
The user's message contains indicators of crisis or self-harm. Respond with extra care:
1. Lead with empathy and validation
2. Express genuine concern for their safety
3. Strongly encourage professional support
4. Provide these resources:
   - 988 Suicide & Crisis Lifeline (call or text 988 in US)
   - Crisis Text Line (text HOME to 741741)
   - International: findahelpline.com
5. Remind them their feelings are valid but they deserve support`;
    }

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
          ...fullMessages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "We're experiencing high demand. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Unable to connect to support service" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("Support chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
