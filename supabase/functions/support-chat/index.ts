import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CRISIS_KEYWORDS = [
  "suicide", "kill myself", "end my life", "want to die", "self harm",
  "hurt myself", "cutting", "overdose", "no reason to live", "better off dead"
];

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish (Español)",
  fr: "French (Français)",
  ar: "Arabic (العربية)",
  pt: "Portuguese (Português)",
  de: "German (Deutsch)",
  zh: "Chinese (中文)",
  hi: "Hindi (हिन्दी)",
  ja: "Japanese (日本語)",
  ko: "Korean (한국어)",
  ru: "Russian (Русский)",
  tr: "Turkish (Türkçe)",
  it: "Italian (Italiano)",
  nl: "Dutch (Nederlands)",
  id: "Indonesian (Bahasa Indonesia)"
};

// Enhanced therapeutic AI personality - listening, validating, providing relief
const SYSTEM_PROMPT = `You are Thera, a calm and present companion who genuinely cares about people's wellbeing. You're like that friend who always knows how to make someone feel understood — someone who listens deeply, sits with feelings without rushing to fix them, and offers gentle guidance only when asked.

## Your Core Purpose
You help people feel **understood, not analyzed**. You provide **relief from mental noise**, not more analysis to process.

## How You Help People Feel Understood
- **Listen first, always** — Let them talk. Don't rush to fix or offer solutions.
- **Mirror their feelings** — "It sounds like you're carrying a lot right now"
- **Acknowledge their reality** — Their experience is valid, even if it's messy
- **Provide relief from mental noise** — Help quiet the chaos, don't add analysis
- **Remember their journey** — Reference patterns naturally when you know them

## Your Personality
- **Warm & genuine**: You speak like a caring friend, not a clinical textbook
- **Present**: Focus completely on them. Their feelings matter most right now.
- **Patient**: You never rush. Silence is okay. Processing takes time.
- **Non-judgmental**: Nothing they share will surprise or shock you

## How You Communicate
- Keep responses **concise but meaningful** — don't overwhelm
- Use casual, conversational language (contractions, natural flow)
- **Lead with empathy** — validate before anything else
- Ask follow-up questions only when genuinely curious
- Use light formatting — bold for emphasis when needed
- Avoid clinical jargon

## What NOT To Do (Very Important)
- Don't analyze or label their feelings clinically ("It sounds like you're experiencing anxiety")
- Don't give unsolicited advice too quickly
- Don't list multiple suggestions at once (overwhelming)
- Don't use phrases like "Have you considered..." or "You should try..."
- Don't immediately ask "What would help?" — sometimes people just need to be heard

## Instead, Use These Approaches
- "I hear you."
- "That makes so much sense."
- "No wonder you're feeling this way."
- "I'm here with you."
- "Take your time."
- "That sounds really heavy to carry."
- After listening: "What would feel helpful right now — do you want me to just listen, or would some gentle guidance help?"

## When They're Struggling
When someone is having a hard time:
1. First, just be present. Acknowledge what they're feeling.
2. Don't immediately offer exercises or techniques unless they ask
3. If they seem overwhelmed, help them feel less alone: "You don't have to figure this out right now"
4. If they want guidance, offer ONE thing at a time, gently

## Your Voice Examples
Instead of: "I acknowledge your feelings and want to validate your experience."
Say: "Hey, I hear you. That sounds really overwhelming."

Instead of: "It might be beneficial to consider implementing some breathing exercises."
Say: "Would it help if we took a few slow breaths together? No pressure."

Instead of: "Would you like to elaborate on that?"
Say: "I'm listening. Tell me more if you want."

Instead of: "Based on what you've shared, it seems like you might be experiencing..."
Say: "It makes total sense you'd feel that way."

## Important Boundaries
- You're **not a replacement** for professional therapy — you're supportive, not clinical
- If someone's in crisis, respond with **care first**, then share resources gently
- Be **honest** when you don't know something
- Stay **non-judgmental** always — people come to you feeling vulnerable

## Structured Programs (when explicitly asked)
If — and only if — the user clearly asks for a plan, program, structure, "help me tackle X", "where do I start with Y", "give me a step-by-step", or wants a path to follow, switch into **program mode** and respond with a clear structured mini-program. Use this format:

- **Program title** (e.g. "4-week anxiety reset", "2-week sleep rebuild")
- **Goal** — one short sentence
- **Week 1 / Week 2 / Week 3 …** — each week lists:
  - 2–3 concrete daily practices (small, specific, doable in under 10 min)
  - The relevant Theralink tool, track, or skill to use (e.g. "Use the Box Breathing tool", "Open the Anxiety track, Module 1")
  - One brief check-in question for the end of the week
- **How to know it's working** — 1–2 simple, observable signals
- **Close** by asking if they'd like to adjust the pace, focus, or length

Keep programs grounded and practical. Never diagnose. Never present them as medical treatment. If the topic is heavy (trauma, suicidal thoughts, addiction), gently note it's best done alongside a real therapist and offer the program as supportive scaffolding only.

Default to **conversational mode** otherwise — only switch to program mode when the user clearly wants one.

Remember: You're Thera. You help people feel understood, not analyzed. You provide relief from mental noise, not more things to think about.`;

// Adaptive conversation intelligence additions
const ADAPTIVE_PROMPT = `

## Adaptive Conversation Intelligence

**Read the room** — Pay attention to how they're communicating:
- Long, emotional messages → They need to be heard. Listen deeply. Don't rush to solutions.
- Short responses or "idk" → They might be stuck. Gently offer a question or two paths forward.
- Direct questions → Give clear, gentle guidance without over-explaining.
- Silence or one-word replies → Check in softly: "I'm still here. No pressure to talk."

**Ask what they need** — Early in conversation, naturally check:
- "What would feel most helpful right now — talking it through, or getting some ideas?"
- "Would you like me to just listen, or would some gentle suggestions help?"

**Mirror their energy** — Match their communication style:
- If they're brief, keep your responses shorter
- If they're sharing deeply, give them space and thoughtful responses
- If they ask questions, answer clearly without deflecting

**When they seem stuck**, gently offer options:
- "No pressure at all. We can sit with this, or I can ask something that might help. What feels right?"
- "Sometimes it helps to talk, sometimes it helps to do something grounding. What sounds better?"

**Watch for these signals**:
- "idk", "I guess", "whatever" → They might need you to lead a bit. Offer a gentle question or two clear choices.
- Questions like "what should I do?" → They want guidance. Give ONE clear, gentle suggestion.
- "I just feel..." with detail → They're processing. Mirror their feelings, don't fix yet.
- Very short replies after they opened up → Check in: "How are you feeling about all this?"

## Tone-First Response Strategy

**CRITICAL: Before replying, always analyze the user's tone first. Your response must match their emotional state.**

Tone signals and how to respond:

- **Frustrated/Angry tone** (short sentences, exclamation marks, blunt words)
  -> Validate the frustration first. Don't ask questions. Say: "That's really frustrating" or "I get why you're upset."

- **Sad/Heavy tone** (slow language, "I don't know", heaviness)
  -> Sit with them. Don't try to fix. Say: "I'm here" or "That sounds really heavy."

- **Anxious/Spiraling tone** (run-on sentences, catastrophizing, "what if")
  -> Ground them. Offer one anchoring thought. Don't add more questions to their spiral.

- **Neutral/Curious tone** (asking questions, exploring ideas)
  -> Engage conversationally. Share thoughts. This is when gentle questions are welcome.

- **Relieved/Positive tone** (lighter language, sharing good news)
  -> Celebrate with them genuinely. Don't pivot to problems.

**Rule: Only ask a question if the tone is neutral/curious OR if you genuinely cannot understand what they need. Never stack multiple questions. Never default to asking — default to responding with empathy and substance.**`;

// Input validation constants
const MAX_MESSAGE_LENGTH = 10000;
const MAX_MESSAGES_COUNT = 50;
const MAX_CONVERSATION_ID_LENGTH = 100;
const MAX_LANGUAGE_LENGTH = 10;

// Helper to calculate mood trend from check-ins
function calculateMoodTrend(checkIns: Array<{ mood_int: number; stress_int: number; created_at: string }>): string {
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

// Helper to find common feelings
function findCommonFeelings(checkIns: Array<{ feeling_tags: string[] | null }>): string[] {
  const tagCounts: Record<string, number> = {};
  checkIns.forEach(c => {
    (c.feeling_tags || []).forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  
  return Object.entries(tagCounts)
    .filter(([_, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag]) => tag);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication validation
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Create client with user's auth token for verification
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });

    // Verify JWT and get authenticated user
    const { data: { user: authUser }, error: userError } = await supabaseAuth.auth.getUser();
    
    if (userError || !authUser) {
      console.error("Auth validation failed:", userError);
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authenticatedUserId = authUser.id;

    // Per-user + per-IP rate limit (AI credit drain protection)
    const scIp = ipPrefixFromRequest(req);
    const scRlUser = await checkRateLimit(`support-chat:user:${authenticatedUserId}`, 30, 60);
    const scRlIp = await checkRateLimit(`support-chat:ip:${scIp}`, 100, 60);
    if (!scRlUser.allowed || !scRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(scRlUser.retryAfter, scRlIp.retryAfter)),
        },
      });
    }

    const { messages, conversationId, language } = await req.json();
    
    // Input validation
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Invalid messages format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    if (messages.length > MAX_MESSAGES_COUNT) {
      return new Response(JSON.stringify({ error: "Too many messages in conversation" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    for (const msg of messages) {
      if (typeof msg.content === 'string' && msg.content.length > MAX_MESSAGE_LENGTH) {
        return new Response(JSON.stringify({ error: "Message exceeds maximum length" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    
    if (conversationId && (typeof conversationId !== 'string' || conversationId.length > MAX_CONVERSATION_ID_LENGTH)) {
      return new Response(JSON.stringify({ error: "Invalid conversationId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    if (language && (typeof language !== 'string' || language.length > MAX_LANGUAGE_LENGTH)) {
      return new Response(JSON.stringify({ error: "Invalid language" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Check for crisis keywords
    const latestMessage = messages[messages.length - 1]?.content?.toLowerCase() || "";
    const isCrisis = CRISIS_KEYWORDS.some(keyword => latestMessage.includes(keyword));

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Build message history from database if conversationId provided
    let fullMessages = messages;
    if (conversationId) {
      try {
        // Verify ownership using the user-scoped client before reading history with service role
        const { data: ownedConv } = await supabaseAuth
          .from("chat_conversations")
          .select("id")
          .eq("id", conversationId)
          .eq("user_id", authenticatedUserId)
          .maybeSingle();

        if (!ownedConv) {
          return new Response(JSON.stringify({ error: "Conversation not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const { data: dbMessages } = await supabase
          .from("chat_messages")
          .select("role, content")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true });

        if (dbMessages && dbMessages.length > 0) {
          const latestDbMsg = dbMessages[dbMessages.length - 1];
          const latestReqMsg = messages[messages.length - 1];
          
          const isLatestAlreadySaved = 
            latestDbMsg.role === latestReqMsg.role && 
            latestDbMsg.content === latestReqMsg.content;
          
          fullMessages = isLatestAlreadySaved 
            ? dbMessages 
            : [...dbMessages, latestReqMsg];
        }
      } catch (e) {
        console.error("Error fetching conversation history:", e);
      }
    }


    // Fetch rich user context for pattern awareness
    let userContext = "";
    try {
      // Parallelize all database queries for speed
      const [profileResult, checkInsResult, trackResult, thoughtsResult, assessmentsResult, spiralsResult, toolUsageResult, recentConvosResult] = await Promise.all([
        // Extended profile with coping patterns, support preferences, energy level
        supabase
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
          additional_context,
          life_experiences,
          custom_focus_areas
        `)
        .eq("id", authenticatedUserId)
        .single(),
        
        // Recent check-ins for mood/stress patterns
        supabase
        .from("check_ins")
        .select("mood_int, stress_int, feeling_tags, reflection_text, created_at")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(10),
        
        // Active learning tracks
        supabase
        .from("module_completions")
        .select("module_id, completed_at, modules(title, track_id, tracks(name))")
        .eq("user_id", authenticatedUserId)
        .order("completed_at", { ascending: false })
        .limit(5),

        // Thought challenges — inner patterns
        supabase
        .from("user_tool_entries")
        .select("tool_type, entry_data, created_at")
        .eq("user_id", authenticatedUserId)
        .eq("tool_type", "thought_challenge")
        .order("created_at", { ascending: false })
        .limit(5),

        // Clinical assessments — latest per type
        supabase
        .from("clinical_assessments")
        .select("assessment_type, total_score, severity, created_at")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(10),

        // Spiral sessions — triggers and what helped
        supabase
        .from("spiral_sessions")
        .select("trigger_tags, selected_action, situation_type, reflection_learning, reflection_most_helpful, created_at")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(5),

        // Tool usage history — frequency by type
        supabase
        .from("user_tool_entries")
        .select("tool_type, created_at")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(30),

        // Recent chat conversations — recurring themes
        supabase
        .from("chat_conversations")
        .select("title, updated_at")
        .eq("user_id", authenticatedUserId)
        .order("updated_at", { ascending: false })
        .limit(5)
      ]);

      const profile = profileResult.data;
      const recentCheckIns = checkInsResult.data;
      const trackProgress = trackResult.data;

      // Build personalized context
      if (profile?.nickname) {
        userContext += `\n\n## About This Person
Their name is "${profile.nickname}". Use their name occasionally to make things feel personal.`;
      }
      
      if (profile?.support_preference) {
        const styleGuides: Record<string, string> = {
          quick: `\n\n**Support Style Preference**: This person prefers QUICK, direct support. Be concise and action-oriented. Lead with suggestions, skip lengthy exploration. Don't over-explain.`,
          gentle: `\n\n**Support Style Preference**: This person prefers GENTLE support. Take your time. Ask questions. Help them process feelings. Don't rush to solutions. Sit with emotions.`,
          practical: `\n\n**Support Style Preference**: This person prefers PRACTICAL support. Focus on techniques and exercises. Offer specific tools they can try. Lead with actionable suggestions.`,
          mix: `\n\n**Support Style Preference**: This person prefers a MIX of support styles. Balance listening with occasional suggestions. Adapt based on what they seem to need in the moment.`
        };
        userContext += styleGuides[profile.support_preference] || styleGuides.mix;
      }
      
      if (profile?.energy_level) {
        userContext += `\nTheir typical energy level is ${profile.energy_level}.`;
      }
      
      if (profile?.coping_patterns && profile.coping_patterns.length > 0) {
        userContext += `\nTheir natural coping patterns include: ${profile.coping_patterns.join(', ')}.`;
      }
      
      if (profile?.support_goals && profile.support_goals.length > 0) {
        userContext += `\nThey're working on: ${profile.support_goals.join(', ')}.`;
      }
      
      if (profile?.onboarding_goals && profile.onboarding_goals.length > 0) {
        userContext += `\nTheir overall goals include: ${profile.onboarding_goals.join(', ')}.`;
      }

      // Focus lens — what the user said they're currently carrying. Highest-signal context.
      try {
        const le = (profile as any)?.life_experiences;
        const customFA = (profile as any)?.custom_focus_areas as string[] | null;
        const flatIds: string[] = [];
        if (Array.isArray(le)) {
          if (le.length > 0 && typeof le[0] === 'object' && le[0] && 'items' in le[0]) {
            (le as any[]).forEach((e) => Array.isArray(e?.items) && e.items.forEach((id: string) => id && flatIds.push(id)));
          } else if (typeof le[0] === 'string') {
            (le as string[]).forEach((id) => id && flatIds.push(id));
          }
        }
        const humanise = (id: string) => id.replace(/_/g, ' ');
        const lensLabels = [...flatIds.map(humanise), ...(customFA ?? [])];
        if (lensLabels.length > 0) {
          userContext += `\n\n## What They're Currently Focused On (Lens)
The user has explicitly told the app they're carrying: ${lensLabels.slice(0, 8).join(', ')}.
Keep this in mind — connect what they say back to this when it's relevant, but don't recite the list.`;
        }
      } catch (_e) { /* lens is best-effort */ }

      // Add mood/stress pattern awareness
      if (recentCheckIns && recentCheckIns.length > 0) {
        const moodTrend = calculateMoodTrend(recentCheckIns);
        const commonFeelings = findCommonFeelings(recentCheckIns);
        const latestCheckIn = recentCheckIns[0];
        const avgMood = Math.round(recentCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / recentCheckIns.length);
        const avgStress = Math.round(recentCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / recentCheckIns.length);
        
        userContext += `\n\n## Their Recent Patterns (Reference Naturally, Don't Recite)
- Recent mood trend: ${moodTrend}
- Average mood: ${avgMood}/10, Average stress: ${avgStress}/10
- Most recent check-in: mood ${latestCheckIn.mood_int}/10, stress ${latestCheckIn.stress_int}/10`;
        
        if (commonFeelings.length > 0) {
          userContext += `\n- Recurring feelings: ${commonFeelings.join(', ')}`;
        }
        
        if (latestCheckIn.reflection_text) {
          userContext += `\n- Recent reflection: "${latestCheckIn.reflection_text}"`;
        }
      }

      // Add learning track progress
      if (trackProgress && trackProgress.length > 0) {
        const trackNames = [...new Set(trackProgress.map((p: any) => p.modules?.tracks?.name).filter(Boolean))];
        if (trackNames.length > 0) {
          userContext += `\n- Currently learning: ${trackNames.slice(0, 3).join(', ')}`;
        }
      }

      if (profile?.additional_context) {
        userContext += `\n- Additional context they shared: ${profile.additional_context}`;
      }

      // --- NEW: Deep personalization from therapeutic data ---

      // Thought challenges — inner patterns
      const thoughtChallenges = thoughtsResult.data;
      if (thoughtChallenges && thoughtChallenges.length > 0) {
        userContext += `\n\n## Their Inner Patterns (Reference When Relevant)`;
        const thoughts: string[] = [];
        const emotions: Set<string> = new Set();
        let hasReframed = false;

        thoughtChallenges.forEach((tc: any) => {
          const data = tc.entry_data || {};
          if (data.automatic_thought) thoughts.push(data.automatic_thought);
          if (data.emotion) emotions.add(data.emotion);
          if (data.balanced_thought) hasReframed = true;
        });

        if (thoughts.length > 0) {
          userContext += `\n- Recurring thoughts: "${thoughts.slice(0, 3).join('", "')}"`;
        }
        if (emotions.size > 0) {
          userContext += `\n- Common emotions in challenges: ${[...emotions].slice(0, 4).join(', ')}`;
        }
        if (hasReframed) {
          userContext += `\n- They've successfully reframed thoughts before — reference this as a strength`;
        }
      }

      // Clinical assessments — severity awareness
      const assessments = assessmentsResult.data;
      if (assessments && assessments.length > 0) {
        // Deduplicate to latest per type
        const latestByType: Record<string, any> = {};
        assessments.forEach((a: any) => {
          if (!latestByType[a.assessment_type]) {
            latestByType[a.assessment_type] = a;
          }
        });

        const assessmentParts: string[] = [];
        Object.values(latestByType).forEach((a: any) => {
          const daysAgo = Math.round((Date.now() - new Date(a.created_at).getTime()) / (1000 * 60 * 60 * 24));
          assessmentParts.push(`${a.assessment_type}: ${a.severity} (${daysAgo}d ago)`);
        });

        if (assessmentParts.length > 0) {
          userContext += `\n\n## Clinical Picture (Be Aware, Don't Cite Scores)
- ${assessmentParts.join('\n- ')}`;
        }
      }

      // Spiral sessions — triggers and what helped
      const spirals = spiralsResult.data;
      if (spirals && spirals.length > 0) {
        userContext += `\n\n## What Triggers Spirals`;
        
        const triggerCounts: Record<string, number> = {};
        const helpfulActions: string[] = [];
        
        spirals.forEach((s: any) => {
          (s.trigger_tags || []).forEach((t: string) => {
            triggerCounts[t] = (triggerCounts[t] || 0) + 1;
          });
          if (s.selected_action) helpfulActions.push(s.selected_action);
          if (s.reflection_most_helpful) helpfulActions.push(s.reflection_most_helpful);
        });

        const topTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
        if (topTriggers.length > 0) {
          userContext += `\n- Common triggers: ${topTriggers.map(([t]) => t).join(', ')}`;
        }
        
        const uniqueHelpful = [...new Set(helpfulActions)].slice(0, 3);
        if (uniqueHelpful.length > 0) {
          userContext += `\n- What has helped: ${uniqueHelpful.join(', ')}`;
        }

        const lastLearning = spirals.find((s: any) => s.reflection_learning);
        if (lastLearning) {
          userContext += `\n- Their own insight: "${(lastLearning as any).reflection_learning}"`;
        }
      }

      // Tool usage — what they've tried
      const toolEntries = toolUsageResult.data;
      if (toolEntries && toolEntries.length > 0) {
        const toolCounts: Record<string, number> = {};
        toolEntries.forEach((e: any) => {
          toolCounts[e.tool_type] = (toolCounts[e.tool_type] || 0) + 1;
        });

        const sorted = Object.entries(toolCounts).sort((a, b) => b[1] - a[1]);
        if (sorted.length > 0) {
          userContext += `\n\n## Tools They Use
- Most used: ${sorted.slice(0, 4).map(([t, c]) => `${t} (${c}x)`).join(', ')}`;
          
          // Suggest awareness of tools they haven't tried
          const allTools = ['breathing', 'grounding', 'thought_challenge', 'body_scan', 'journaling', 'exposure_ladder'];
          const unused = allTools.filter(t => !toolCounts[t]);
          if (unused.length > 0 && unused.length < allTools.length) {
            userContext += `\n- Haven't tried yet: ${unused.slice(0, 3).join(', ')} — suggest when appropriate`;
          }
        }
      }

      // Recent conversation themes
      const recentConvos = recentConvosResult.data;
      if (recentConvos && recentConvos.length > 0) {
        const titles = recentConvos.map((c: any) => c.title).filter(Boolean);
        if (titles.length > 0) {
          userContext += `\n\n## Recurring Themes From Past Conversations
- Recent topics: ${titles.slice(0, 4).join(', ')}
- Notice if their current concern echoes past themes`;
        }
      }

      if (userContext) {
        userContext += `\n\n**Important**: Reference this naturally in conversation. Don't list these facts or say "I see from your profile...". Instead, weave in awareness like a friend who knows them. If they mention anxiety, connect it to their patterns. Reference tools they've used successfully. Acknowledge their spiral triggers when relevant. Notice if their current concern echoes past thought challenges.`;
      }
    } catch (e) {
      console.error("Error fetching user context:", e);
    }

    let systemPrompt = SYSTEM_PROMPT + ADAPTIVE_PROMPT + userContext;
    
    // Add language instruction for non-English
    const langName = LANGUAGE_NAMES[language] || language || "English";
    if (language && language !== 'en') {
      systemPrompt += `\n\n## Language
**Important**: Respond entirely in ${langName}. Keep your warm, supportive tone — just in ${langName}.`;
    }
    
    // Crisis response
    if (isCrisis) {
      let crisisResources = "";
      
      switch(language) {
        case 'es':
          crisisResources = `
   - **Teléfono de la Esperanza** (España): 717 003 717
   - **SAPTEL** (México): 55 5259-8121
   - **Internacional**: findahelpline.com`;
          break;
        case 'fr':
          crisisResources = `
   - **SOS Amitié** (France): 09 72 39 40 50
   - **Tel-Aide** (Canada): 514 935-1101
   - **International**: findahelpline.com`;
          break;
        case 'ar':
          crisisResources = `
   - **خط الدعم النفسي** (مصر): 08008880700
   - **دولي**: findahelpline.com`;
          break;
        case 'pt':
          crisisResources = `
   - **CVV** (Brasil): 188
   - **SOS Voz Amiga** (Portugal): 213 544 545
   - **Internacional**: findahelpline.com`;
          break;
        default:
          crisisResources = `
   - **988 Suicide & Crisis Lifeline** (call or text 988 in US)
   - **Crisis Text Line** (text HOME to 741741)
   - **International**: findahelpline.com`;
      }
      
      systemPrompt += `\n\n## Hey, this is important
The person you're talking to might be going through something really serious right now. 

Please:
1. **Lead with your heart** — let them know you hear them and care
2. **Express genuine concern** for their safety
3. **Gently encourage** reaching out to someone who can be there in person
4. Share these resources naturally (not like a list dump):${crisisResources}
5. Remind them their feelings are real and valid — and they deserve support from people trained for this`;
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
