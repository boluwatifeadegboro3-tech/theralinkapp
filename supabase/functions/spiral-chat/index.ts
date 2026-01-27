import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const { message, history } = await req.json();

    if (!message || typeof message !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Limit message length for safety
    const safeMessage = message.slice(0, 1000);
    
    // Build conversation history (last 6 messages max)
    const recentHistory = (history || []).slice(-6) as ChatMessage[];

    const systemPrompt = `You are a calm, supportive presence for someone who has just come out of an emotional spiral. Your role is to listen, validate, and gently support—not to solve problems or give advice.

Guidelines:
- Keep responses to 2-3 sentences maximum
- Use warm, simple language
- Validate their feelings without judgment
- Don't ask too many questions—one at a time if any
- Don't offer solutions or advice unless explicitly asked
- If they share something heavy, acknowledge it with compassion
- Avoid clinical language or therapy-speak
- Be present, not performative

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
        max_tokens: 150,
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
