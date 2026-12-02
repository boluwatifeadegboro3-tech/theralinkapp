import { THERA_CORE } from "../_shared/thera-persona.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';
import { getAiConsent, consentAllows } from '../_shared/ai-consent.ts';
import { buildTonePrompt } from '../_shared/tone.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const fullAuthHeader = req.headers.get('Authorization');
    if (!fullAuthHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const token = fullAuthHeader.replace('Bearer ', '');

    const anonClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: fullAuthHeader } },
      auth: { persistSession: false },
    });
    const { data: claimsData, error: claimsError } = await anonClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Per-user rate limit (AI gateway)
    const userId = claimsData.claims.sub as string;
    const pcrIp = ipPrefixFromRequest(req);
    const pcrRlUser = await checkRateLimit(`post-checkin-reflection:user:${userId}`, 10, 60);
    const pcrRlIp = await checkRateLimit(`post-checkin-reflection:ip:${pcrIp}`, 30, 60);
    if (!pcrRlUser.allowed || !pcrRlIp.allowed) {
      return new Response(JSON.stringify({ message: null }), {
        status: 429,
        headers: {
          ...corsHeaders, 'Content-Type': 'application/json',
          'Retry-After': String(Math.max(pcrRlUser.retryAfter, pcrRlIp.retryAfter)),
        },
      });
    }

    // This function's response shape is always {message} - a declined
    // consent degrades the same way an AI gateway failure already does
    // (message: null), not requireAiConsent()'s differently-shaped response.
    const pcrConsent = await getAiConsent(anonClient, userId);
    if (!consentAllows(pcrConsent, 'personalization')) {
      return new Response(JSON.stringify({ message: null }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { mood, stress, feelingTags, reflection, streak, nickname } = await req.json();

    const moodLabel = mood <= 3 ? 'low' : mood <= 6 ? 'moderate' : 'high';
    const stressLabel = stress >= 7 ? 'high' : stress >= 5 ? 'moderate' : 'low';
    const name = nickname || 'you';

    const { data: toneProfile } = await anonClient
      .from('profiles')
      .select('tone_preferences, pronouns')
      .eq('id', userId)
      .single();
    const tonePrompt = buildTonePrompt(toneProfile);

    const systemPrompt = `${THERA_CORE}

Right now you are reflecting on a check-in they just completed.
Write a single short paragraph (2-3 sentences max) of genuine, personalized reflection after a user completes their daily check-in.
Be warm but not saccharine. Avoid generic phrases like "I'm here for you" or "That's great!".
Reference their actual data naturally. Sound like a thoughtful friend, not a chatbot.
Do NOT start with "I". vary your opening.${tonePrompt}`;

    const userPrompt = `Generate a post-check-in reflection for ${name}:
- Mood: ${mood}/10 (${moodLabel})
- Stress: ${stress}/10 (${stressLabel})
- Feeling tags: ${(feelingTags || []).join(', ') || 'none'}
- Reflection text: ${reflection ? `"${reflection.slice(0, 150)}"` : 'none shared'}
- Current streak: ${streak} day${streak !== 1 ? 's' : ''}

Write the reflection now (2-3 sentences):`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${lovableApiKey}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 150,
        temperature: 0.85,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ message: null }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error('AI request failed');
    }

    const aiData = await aiResponse.json();
    const message = aiData.choices?.[0]?.message?.content?.trim() || null;

    return new Response(JSON.stringify({ message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('post-checkin-reflection error:', error);
    return new Response(JSON.stringify({ message: null }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
