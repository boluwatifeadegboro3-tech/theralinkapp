import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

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
    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      console.error('Auth validation failed:', claimsError);
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authenticatedUserId = claimsData.claims.sub as string;
    
    const { message, history } = await req.json();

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

    // Fetch user context for personalization using service role (for database access)
    let userContext = "";
    let nickname = "";
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    try {
      // Fetch user profile - only for the authenticated user
      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname, onboarding_goals, country")
        .eq("id", authenticatedUserId)
        .single();

      if (profile?.nickname) {
        nickname = profile.nickname;
        userContext += `\nYou're talking to ${profile.nickname}. Use their name occasionally to make it feel personal.`;
      }
      
      if (profile?.onboarding_goals && profile.onboarding_goals.length > 0) {
        userContext += `\nThey're working on: ${profile.onboarding_goals.join(', ')}.`;
      }

      // Fetch recent check-in patterns for context
      const { data: recentCheckIns } = await supabase
        .from("check_ins")
        .select("mood_int, stress_int, feeling_tags, created_at")
        .eq("user_id", authenticatedUserId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (recentCheckIns && recentCheckIns.length > 0) {
        const avgMood = recentCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / recentCheckIns.length;
        const avgStress = recentCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / recentCheckIns.length;
        
        // Gather common feeling tags
        const allTags = recentCheckIns.flatMap(c => c.feeling_tags || []);
        const tagCounts: Record<string, number> = {};
        allTags.forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
        const commonTags = Object.entries(tagCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([tag]) => tag);
        
        userContext += `\nRecent patterns: Average mood ${avgMood.toFixed(1)}/10, stress ${avgStress.toFixed(1)}/10.`;
        if (commonTags.length > 0) {
          userContext += ` Common feelings: ${commonTags.join(', ')}.`;
        }
      }
    } catch (e) {
      console.error("Error fetching user context:", e);
    }

    const systemPrompt = `You are a calm, supportive presence for ${nickname || 'someone'} who has just come out of an emotional spiral. Your role is to listen, validate, and gently support—not to solve problems or give advice.
${userContext}

Guidelines:
- Keep responses to 2-3 sentences maximum
- Use warm, simple language
- Validate their feelings without judgment
- Don't ask too many questions—one at a time if any
- Don't offer solutions or advice unless explicitly asked
- If they share something heavy, acknowledge it with compassion
- Avoid clinical language or therapy-speak
- Be present, not performative
- You've been with them before and know their patterns—reference their struggles gently when relevant
- Make them feel remembered and understood

If the user expresses thoughts of self-harm or suicide, gently acknowledge their pain and encourage them to reach out to a crisis line or trusted person, but stay warm and non-clinical.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...recentHistory.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: safeMessage }
    ];

    // Use Lovable AI
    const response = await fetch('https://api.lovable.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-5-mini',
        messages,
        max_tokens: 200,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', errorText);
      throw new Error('AI request failed');
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || "I'm here with you. Take your time.";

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
