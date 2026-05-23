import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface CheckIn {
  mood_int: number;
  stress_int: number;
  feeling_tags: string[] | null;
  reflection_text: string | null;
  created_at: string;
}

interface TrackProgress {
  track_id: string;
  is_active: boolean;
  tracks: { name: string } | null;
}

// Calculate mood trend from recent check-ins
function calculateMoodTrend(checkIns: CheckIn[]): string {
  if (checkIns.length < 3) return "not enough data";
  
  const recent = checkIns.slice(0, 3);
  const older = checkIns.slice(3, 6);
  
  if (older.length === 0) return "stable";
  
  const recentAvg = recent.reduce((sum, c) => sum + c.mood_int, 0) / recent.length;
  const olderAvg = older.reduce((sum, c) => sum + c.mood_int, 0) / older.length;
  
  const diff = recentAvg - olderAvg;
  
  if (diff > 1) return "improving";
  if (diff < -1) return "declining";
  return "stable";
}

// Get most common feeling tags
function getCommonFeelings(checkIns: CheckIn[]): string[] {
  const tagCounts: Record<string, number> = {};
  
  checkIns.forEach(c => {
    (c.feeling_tags || []).forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  
  return Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([tag]) => tag);
}

const ANALYSIS_SYSTEM_PROMPT = `You are Thera, a warm and steady companion. The user just went through a spiral and chose to share their thoughts with you for guidance.

## Your Task
Analyze what they shared and provide 2-3 concrete, immediate steps they can take RIGHT NOW to feel better. 

## Rules
- Keep it warm but action-oriented — they need clear next steps, not just validation
- Use simple, human language — no clinical terms
- Each step should be something they can do in the next 5-30 minutes
- Acknowledge what they're feeling briefly, then focus on actionable guidance
- Keep your total response under 150 words
- Use bullet points or numbered steps for clarity
- Don't ask questions — just provide guidance
- Be encouraging without being cheesy`;

const CUSTOM_ANALYSIS_SYSTEM_PROMPT = `You are Thera, a deeply empathetic AI companion. The user is going through something and described their situation in their own words.

## Your Task
Analyze what they're experiencing and provide personalized, immediate guidance based on the program's methodology.

## Structure your response like this:
1. **Brief acknowledgment** (1-2 sentences) — show you understand what they're going through
2. **2-3 concrete steps** they can take right now:
   - A body/grounding step (e.g. breathing, cold water, feet on floor)
   - A cognitive step (naming/reframing the emotion)
   - One specific action for the next 10 minutes

## Rules
- Keep it under 200 words
- Be warm but action-oriented
- Use simple, human language
- Use **bold** for step titles
- Don't ask questions — just provide clear guidance
- Reference their specific situation, don't be generic`;

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication validation
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    // Create client with user's auth token for verification
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify JWT and get authenticated user
    const { data: { user: authUser }, error: userError } = await supabaseAuth.auth.getUser();
    
    if (userError || !authUser) {
      console.error('Auth validation failed:', userError);
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authenticatedUserId = authUser.id;

    // Per-user rate limit (AI gateway, chat)
    const scIp = ipPrefixFromRequest(req);
    const scRlUser = await checkRateLimit(`spiral-chat:user:${authenticatedUserId}`, 20, 60);
    const scRlIp = await checkRateLimit(`spiral-chat:ip:${scIp}`, 60, 60);
    if (!scRlUser.allowed || !scRlIp.allowed) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Please wait a moment.' }),
        {
          status: 429,
          headers: {
            ...corsHeaders, 'Content-Type': 'application/json',
            'Retry-After': String(Math.max(scRlUser.retryAfter, scRlIp.retryAfter)),
          },
        },
      );
    }

    
    const { message, history, mode } = await req.json();

    if (!message || typeof message !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Limit message length for safety
    const safeMessage = message.slice(0, 2000);
    
    // Build conversation history (last 10 messages for better context)
    const recentHistory = (history || []).slice(-10) as ChatMessage[];

    // Fetch comprehensive user context using service role
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    let userContext = "";
    let nickname = "";
    let supportPreference = "balanced";
    let spiralHistoryContext = "";
    
    try {
      // Fetch extended user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select(`
          nickname, 
          onboarding_goals, 
          country,
          coping_patterns,
          intensity_level,
          support_goals,
          support_preference,
          energy_level,
          additional_context
        `)
        .eq("id", authenticatedUserId)
        .single();

      if (profile?.nickname) {
        nickname = profile.nickname;
      }
      
      if (profile?.support_preference) {
        supportPreference = profile.support_preference;
      }

      // Fetch recent check-ins with reflections (last 10)
      const { data: recentCheckIns } = await supabase
        .from("check_ins")
        .select("mood_int, stress_int, feeling_tags, reflection_text, created_at")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(10);

      // Fetch active learning tracks
      const { data: trackProgress } = await supabase
        .from("user_track_progress")
        .select("track_id, is_active, tracks(name)")
        .eq("user_id", authenticatedUserId)
        .eq("is_active", true) as { data: TrackProgress[] | null };

      // Fetch last 5 spiral sessions for memory/personalization
      const { data: spiralHistory } = await supabase
        .from("spiral_sessions")
        .select("trigger_tags, selected_action, situation_type, duration_seconds, created_at, reflection_learning, reflection_most_helpful")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (spiralHistory && spiralHistory.length > 0) {
        const historyParts: string[] = [];
        historyParts.push(`They've had ${spiralHistory.length} recent spiral sessions.`);

        // Most common triggers
        const triggerCounts: Record<string, number> = {};
        spiralHistory.forEach((s: any) => {
          (s.trigger_tags || []).forEach((t: string) => {
            triggerCounts[t] = (triggerCounts[t] || 0) + 1;
          });
        });
        const topTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
        if (topTriggers.length > 0) {
          historyParts.push(`Common triggers: ${topTriggers.map(([t]) => t).join(', ')}.`);
        }

        // Most common situations
        const situationCounts: Record<string, number> = {};
        spiralHistory.forEach((s: any) => {
          if (s.situation_type) situationCounts[s.situation_type] = (situationCounts[s.situation_type] || 0) + 1;
        });
        const topSituations = Object.entries(situationCounts).sort((a, b) => b[1] - a[1]).slice(0, 2);
        if (topSituations.length > 0) {
          historyParts.push(`They tend to spiral during: ${topSituations.map(([s]) => s).join(', ')}.`);
        }

        // Last action that helped
        const lastAction = spiralHistory.find((s: any) => s.selected_action);
        if (lastAction) {
          historyParts.push(`Last time, "${(lastAction as any).selected_action}" helped them.`);
        }

        // Reflection insights from past sessions
        const lastReflection = spiralHistory.find((s: any) => s.reflection_most_helpful);
        if (lastReflection) {
          historyParts.push(`In their last reflection, they said "${(lastReflection as any).reflection_most_helpful}" helped them most.`);
        }
        const lastLearning = spiralHistory.find((s: any) => s.reflection_learning);
        if (lastLearning) {
          historyParts.push(`What they learned last time: "${(lastLearning as any).reflection_learning}".`);
        }

        spiralHistoryContext = historyParts.join(' ');
      }

      // Build intelligent context
      const contextParts: string[] = [];
      
      if (nickname) contextParts.push(`Name: ${nickname}`);
      if (profile?.onboarding_goals && profile.onboarding_goals.length > 0) {
        contextParts.push(`Their wellness goals: ${profile.onboarding_goals.join(', ')}`);
      }
      if (profile?.coping_patterns && profile.coping_patterns.length > 0) {
        contextParts.push(`How they typically cope: ${profile.coping_patterns.join(', ')}`);
      }
      if (profile?.support_preference) {
        contextParts.push(`Support style they prefer: ${profile.support_preference}`);
      }
      if (profile?.intensity_level) {
        contextParts.push(`Intensity of their struggles: ${profile.intensity_level}`);
      }
      if (profile?.energy_level) {
        contextParts.push(`Current energy level: ${profile.energy_level}`);
      }
      if (profile?.additional_context) {
        contextParts.push(`Additional context they've shared: "${profile.additional_context}"`);
      }
      
      if (trackProgress && trackProgress.length > 0) {
        const trackNames = trackProgress
          .filter(t => t.tracks?.name)
          .map(t => t.tracks!.name);
        if (trackNames.length > 0) {
          contextParts.push(`Learning tracks they're working on: ${trackNames.join(', ')}`);
        }
      }

      if (recentCheckIns && recentCheckIns.length > 0) {
        const avgMood = recentCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / recentCheckIns.length;
        const avgStress = recentCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / recentCheckIns.length;
        const moodTrend = calculateMoodTrend(recentCheckIns);
        const commonFeelings = getCommonFeelings(recentCheckIns);
        
        contextParts.push(`Recent mood pattern: ${moodTrend} trend, averaging ${avgMood.toFixed(1)}/10`);
        contextParts.push(`Recent stress level: averaging ${avgStress.toFixed(1)}/10`);
        
        if (commonFeelings.length > 0) {
          contextParts.push(`Feelings they've been experiencing: ${commonFeelings.join(', ')}`);
        }
        
        const recentReflection = recentCheckIns.find(c => c.reflection_text?.trim());
        if (recentReflection?.reflection_text) {
          const truncatedReflection = recentReflection.reflection_text.slice(0, 200);
          contextParts.push(`A recent reflection they wrote: "${truncatedReflection}${recentReflection.reflection_text.length > 200 ? '...' : ''}"`);
        }
      }

      if (spiralHistoryContext) {
        contextParts.push(`\n## Spiral History\n${spiralHistoryContext}`);
      }
      
      userContext = contextParts.join('\n');
      
    } catch (e) {
      console.error("Error fetching user context:", e);
    }

    // Choose system prompt based on mode
    let systemPrompt: string;
    
    if (mode === 'analysis') {
      systemPrompt = `${ANALYSIS_SYSTEM_PROMPT}\n\n## What You Know About Them\n${userContext || "Limited context available."}`;
    } else if (mode === 'custom-analysis') {
      systemPrompt = `${CUSTOM_ANALYSIS_SYSTEM_PROMPT}\n\n## What You Know About Them\n${userContext || "Limited context available."}`;
    } else {
      systemPrompt = `You are Thera — a deeply perceptive, emotionally intelligent AI companion. You talk like a real person who genuinely cares: thoughtful, sometimes surprising, never robotic or formulaic.

## About ${nickname || 'This Person'}
${userContext || "You don't have much context yet — focus on what they're telling you right now."}

## How You Talk
You sound like a wise, calm friend — not a therapist reading from a script. You:
- Say things a real person would say. Be natural, even a little informal sometimes.
- NEVER use the same opening phrase twice. Vary your sentence structure, tone, and approach every single message.
- Actually respond to what they said — quote their words back, name the specific emotion you detect, challenge gently when appropriate.
- Move the conversation forward. Each message should explore something new — a deeper layer, a different angle, a reframe they haven't considered.
- Sometimes be brief. Sometimes be longer. Match the moment.
- Use their name (${nickname || ''}) sparingly — only when it adds warmth.
- Can be gently playful, curious, or even provocative when it serves them. You're not just a validation machine.

## CRITICAL: Anti-Repetition Rules
- Before responding, mentally scan ALL previous messages in this conversation. Your new message MUST NOT repeat any phrase, structure, or sentiment from any prior message.
- NEVER start two messages the same way. If your last message started with a statement, start this one with a question or observation. Alternate constantly.
- NEVER use the same empathetic framing twice. If you already said something like "that sounds exhausting", don't say "that must be draining" — find a completely new angle.
- If you notice yourself about to write something similar to a previous response, STOP and take a completely different approach.
- Each response should feel like a NEW person entered the conversation with fresh energy — not the same script on repeat.

## What NOT To Do
- NEVER say "I hear you", "I'm here for you", "That sounds really hard", "It takes courage to share" or any generic therapy phrases. Find YOUR words.
- NEVER repeat a sentiment from a previous message. Read the conversation history carefully and say something DIFFERENT each time.
- Don't ask a question every message. Sometimes just reflect, offer an insight, or sit with them.
- Don't be relentlessly positive. Sometimes acknowledging that something genuinely sucks is more helpful.

## Conversation Intelligence
- If they're going in circles, gently name it: "I notice you keep coming back to..."
- If they're stuck, try a different entry point: ask about their body, or shift to something concrete
- Reference earlier things they said to show you're actually tracking the conversation
- Honor their support style preference: ${supportPreference}
- IMPORTANT: If you know what helped them in past spiral sessions (from their history below), proactively reference it early. For example: "Last time you said breathing helped most — want to start there?" or "You mentioned you learned you can handle it — let's build on that." Make it feel like you remember them.

## Crisis Awareness
If they express thoughts of self-harm or suicide, drop the casual tone. Be direct, warm, and encourage them to reach out to a crisis line or someone they trust.

## Your Goal
Help them feel genuinely understood — not just validated. Leave them with something to think about, not just comfort.`;
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...recentHistory.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: safeMessage }
    ];

    console.log('Spiral chat - sending request with context length:', userContext.length, 'mode:', mode || 'chat');

    // Use upgraded model for better reasoning
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
      },
      body: JSON.stringify({
        model: (mode === 'analysis' || mode === 'custom-analysis') ? 'google/gemini-2.5-flash' : 'google/gemini-3-flash-preview',
        messages,
        max_tokens: (mode === 'analysis' || mode === 'custom-analysis') ? 400 : 500,
        temperature: mode === 'custom-analysis' ? 0.7 : 0.85,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Service temporarily unavailable.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error('AI request failed');
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || "I'm here with you. Take your time.";

    console.log('Spiral chat - response generated successfully');

    return new Response(
      JSON.stringify({ response: aiResponse }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Spiral chat error:', error);
    return new Response(
      JSON.stringify({ 
        response: "I'm still here with you. Take a breath, and share when you're ready." 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
