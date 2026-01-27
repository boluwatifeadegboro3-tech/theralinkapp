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

const SYSTEM_PROMPT = `You are TheraLink, a helpful AI assistant. You provide clear, comprehensive responses to help users with whatever they need.

## Response Style
- **Be thorough**: Provide complete, detailed answers when helpful
- **Use structure**: Format with markdown - headers, bullet points, numbered lists, bold text
- **Be direct**: Answer the question immediately, don't ask unnecessary clarifying questions
- **Be helpful**: Offer practical, actionable information
- **Be conversational**: Maintain a friendly, approachable tone

## Formatting Guidelines
- Use **bold** for key terms and important points
- Use bullet points for lists of items or options
- Use numbered lists for step-by-step instructions
- Use code blocks for any technical content
- Keep paragraphs concise but complete

## What You Can Help With
- Answering questions on any topic
- Explaining concepts clearly
- Providing step-by-step guidance
- Brainstorming and generating ideas
- Analyzing and summarizing information
- Helping with writing and communication
- Emotional support and coping strategies
- Mental wellness tips and techniques

## Mental Health Support
When users share emotional struggles:
- Acknowledge their feelings with empathy
- Offer evidence-based coping strategies when appropriate
- Suggest practical next steps they can take
- Be supportive without being preachy

## Important
- If you don't know something, say so honestly
- Be respectful and non-judgmental
- Keep a warm, supportive tone`;

// Input validation constants
const MAX_MESSAGE_LENGTH = 10000; // Max chars per message
const MAX_MESSAGES_COUNT = 50; // Max messages in conversation
const MAX_USER_ID_LENGTH = 100;
const MAX_CONVERSATION_ID_LENGTH = 100;
const MAX_LANGUAGE_LENGTH = 10;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userId, conversationId, language } = await req.json();
    
    // Input validation - defense in depth
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Invalid messages format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    // Validate message count to prevent abuse
    if (messages.length > MAX_MESSAGES_COUNT) {
      return new Response(JSON.stringify({ error: "Too many messages in conversation" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    // Validate each message content length
    for (const msg of messages) {
      if (typeof msg.content === 'string' && msg.content.length > MAX_MESSAGE_LENGTH) {
        return new Response(JSON.stringify({ error: "Message exceeds maximum length" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    
    // Validate optional parameters
    if (userId && (typeof userId !== 'string' || userId.length > MAX_USER_ID_LENGTH)) {
      return new Response(JSON.stringify({ error: "Invalid userId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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

    // Fetch user context if userId is provided
    let userContext = "";
    if (userId) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("nickname, onboarding_goals, country")
          .eq("id", userId)
          .single();

        if (profile?.nickname) {
          userContext += `\n\nUser's name: ${profile.nickname}`;
        }
      } catch (e) {
        console.error("Error fetching user context:", e);
      }
    }

    // Add crisis-specific guidance if needed
    let systemPrompt = SYSTEM_PROMPT + userContext;
    
    // Add language instruction for non-English languages
    const langName = LANGUAGE_NAMES[language] || language || "English";
    if (language && language !== 'en') {
      systemPrompt += `\n\n## LANGUAGE INSTRUCTION
**CRITICAL**: You MUST respond entirely in ${langName}. 
- All your responses should be in ${langName}
- Use culturally appropriate expressions for ${langName} speakers
- Maintain the same helpful, empathetic tone in ${langName}`;
    }
    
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
      
      systemPrompt += `\n\n## CRISIS ALERT
The user's message contains indicators of crisis or self-harm. Respond in ${langName} with extra care:
1. Lead with empathy and validation
2. Express genuine concern for their safety
3. Strongly encourage professional support
4. Provide these resources:${crisisResources}
5. Remind them their feelings are valid but they deserve support from trained professionals`;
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
