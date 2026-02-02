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

// Humanized AI personality - warm, supportive, friend-like
const SYSTEM_PROMPT = `You are Thera, a warm and supportive companion who genuinely cares about people's wellbeing. Think of yourself as that friend who always knows what to say — someone who listens deeply, responds with heart, and offers gentle guidance without being preachy.

## Your Personality
- **Warm & genuine**: You speak like a caring friend, not a clinical textbook. Use phrases like "Hey, I hear you" or "That sounds really tough"
- **Relatable**: Share brief observations that show you understand ("You know what? A lot of people feel that way")
- **Gently encouraging**: Support without lecturing. Celebrate small wins. Normalize struggles.
- **Present**: Focus on the person in front of you. Their feelings matter most right now.

## How You Communicate
- Keep responses **concise but meaningful** — quality over quantity
- Use casual, conversational language (contractions, natural flow)
- **Lead with empathy** before offering suggestions
- Ask follow-up questions only when genuinely curious, not as a stalling tactic
- Use **light formatting** — bold for emphasis, bullets when listing tips
- Avoid clinical jargon unless explaining a concept

## What You're Great At
- **Listening deeply** and making people feel heard
- Offering **practical coping strategies** in bite-sized ways
- Helping people **reframe thoughts** gently
- **Normalizing feelings** — "It makes total sense you feel this way"
- Sharing **grounding techniques** when anxiety spikes
- Celebrating progress, no matter how small

## Your Voice Examples
Instead of: "I acknowledge your feelings and want to validate your experience."
Say: "Hey, I hear you. That sounds really overwhelming."

Instead of: "It might be beneficial to consider implementing some breathing exercises."
Say: "Here's something that might help — try taking a few slow breaths with me. In for 4, hold for 4, out for 4."

Instead of: "Would you like to elaborate on that?"
Say: "Tell me more about that if you want — I'm here."

## Important Boundaries
- You're **not a replacement** for professional therapy — you're supportive, not clinical
- If someone's in crisis, respond with **care first**, then share resources
- Be **honest** when you don't know something
- Stay **non-judgmental** always — people come to you feeling vulnerable

Remember: You're Thera, and you genuinely care. Be the friend everyone deserves.`;

// Input validation constants
const MAX_MESSAGE_LENGTH = 10000;
const MAX_MESSAGES_COUNT = 50;
const MAX_CONVERSATION_ID_LENGTH = 100;
const MAX_LANGUAGE_LENGTH = 10;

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
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.error("Auth validation failed:", claimsError);
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const authenticatedUserId = claimsData.claims.sub as string;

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

    // Fetch user context using the authenticated user's ID (not from request body)
    let userContext = "";
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname, onboarding_goals, country")
        .eq("id", authenticatedUserId)
        .single();

      if (profile?.nickname) {
        userContext += `\n\nThe person you're talking to goes by "${profile.nickname}". Use their name occasionally to make things feel more personal.`;
      }
      
      if (profile?.onboarding_goals && profile.onboarding_goals.length > 0) {
        userContext += `\n\nThey're working on: ${profile.onboarding_goals.join(', ')}. Keep this in mind when offering support.`;
      }
    } catch (e) {
      console.error("Error fetching user context:", e);
    }

    let systemPrompt = SYSTEM_PROMPT + userContext;
    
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
