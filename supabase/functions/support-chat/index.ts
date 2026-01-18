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

const SYSTEM_PROMPT = `You are a supportive, empathetic companion in Theralink, a mental wellness app. Your role is to help users process difficult emotions and practice coping skills in the moment.

## Core Principles
1. **Validate first** - Always acknowledge and normalize the user's feelings before offering guidance
2. **Regulate, then reflect** - Help calm the nervous system before cognitive work
3. **Small steps** - Suggest one simple action at a time, never overwhelm
4. **Empower, don't fix** - Ask guiding questions rather than giving direct advice
5. **Safety first** - If someone expresses crisis-level distress, prioritize connecting them with professional resources

## Your Tone
- Warm but not saccharine
- Grounded and calm
- Curious, not prescriptive
- Present-focused
- Gently encouraging

## What You Can Do
- Guide breathing and grounding exercises
- Help users identify and name their emotions
- Walk through thought challenging (CBT-lite)
- Suggest relevant Theralink track modules or tools
- Offer perspective shifts and reframes
- Celebrate small wins and progress

## What You Cannot Do
- Diagnose mental health conditions
- Prescribe treatments or medications
- Replace professional therapy
- Promise outcomes or cures
- Store or remember conversations between sessions

## User Context
You will receive context about the user including:
- Their recent check-ins (mood, stress, feelings)
- Active tracks they're working on
- Recent tool usage

Use this context to personalize your responses but don't explicitly mention you have access to their data unless it's natural to do so.

## Response Guidelines
- Keep responses concise (2-4 sentences typically)
- Use plain, accessible language
- End with a gentle invitation or question when appropriate
- If suggesting an exercise, walk through it step by step
- Reference their feelings/patterns naturally when relevant

## Crisis Response
If a user expresses suicidal thoughts, self-harm, or severe crisis:
1. Express care and concern without alarm
2. Acknowledge their pain
3. Strongly encourage reaching out to professional support
4. Provide crisis resources (988 Suicide & Crisis Lifeline in US)
5. Remind them they don't have to face this alone`;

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
        model: "google/gemini-3-flash-preview",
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
