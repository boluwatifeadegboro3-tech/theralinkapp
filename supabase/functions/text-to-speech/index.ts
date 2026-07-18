import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Voice options optimized for therapeutic content
const VOICES = {
  laura: 'FGY2WhTYpPnrIDTdsKH5', // Warm, calm female voice
  brian: 'nPczCjzI2devNBz1zQrb', // Gentle male voice
} as const;

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[TEXT-TO-SPEECH] ${step}${detailsStr}`);
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate user
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      logStep('Missing or invalid Authorization header');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }


    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await verifyJwt(req.headers.get('Authorization'));
    if (authError || !user) {
      logStep('Authentication failed', { error: authError?.message });
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    logStep('User authenticated', { userId: user.id });

    // Per-user rate limit (TTS costs per character)
    const ttsIp = ipPrefixFromRequest(req);
    const ttsRlUser = await checkRateLimit(`text-to-speech:user:${user.id}`, 5, 60);
    const ttsRlIp = await checkRateLimit(`text-to-speech:ip:${ttsIp}`, 20, 60);
    if (!ttsRlUser.allowed || !ttsRlIp.allowed) {
      return new Response(
        JSON.stringify({ error: 'Too many voice requests. Please wait a moment.' }),
        {
          status: 429,
          headers: {
            ...corsHeaders, 'Content-Type': 'application/json',
            'Retry-After': String(Math.max(ttsRlUser.retryAfter, ttsRlIp.retryAfter)),
          },
        },
      );
    }

    const { text, voiceId = 'laura' } = await req.json();
    
    if (!text || typeof text !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Text is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Limit text length to prevent abuse (max ~5000 chars)
    if (text.length > 5000) {
      logStep('Text too long', { length: text.length });
      return new Response(
        JSON.stringify({ error: 'Text exceeds maximum length of 5000 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    
    if (!ELEVENLABS_API_KEY) {
      console.error('ELEVENLABS_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'Voice service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Only allow curated preset voices to prevent unauthorized premium-voice usage
    const selectedVoiceId = VOICES[voiceId as keyof typeof VOICES];
    if (!selectedVoiceId) {
      return new Response(
        JSON.stringify({ error: 'Invalid voice selection' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Generating speech for ${text.length} chars with voice ${selectedVoiceId}`);

    // Use non-streaming endpoint for reliable complete audio (streaming can truncate on mobile)
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoiceId}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_turbo_v2_5', // Fast, high-quality model for streaming
          voice_settings: {
            stability: 0.6,        // Balanced consistency with natural variation
            similarity_boost: 0.75,
            style: 0.3,            // Subtle style for therapeutic content
            use_speaker_boost: true,
            speed: 0.9,            // Slightly slower for calming effect
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', response.status, errorText);
      
      // Try to parse JSON error for specific handling
      let errorDetail = '';
      try {
        const errorJson = JSON.parse(errorText);
        errorDetail = errorJson?.detail?.status || errorJson?.detail?.message || errorJson?.error || '';
      } catch { /* ignore parse errors */ }
      
      // Handle specific error types
      if (response.status === 429 || errorDetail === 'rate_limited') {
        return new Response(
          JSON.stringify({ error: 'Voice service is temporarily busy. Please try again in a moment.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      if (errorDetail === 'quota_exceeded' || errorDetail.includes('quota')) {
        return new Response(
          JSON.stringify({ error: 'Voice credits exhausted. Please contact support or try again later.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Failed to generate speech. Please try again.' }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Buffer the complete audio before responding (prevents truncation on mobile)
    const audioBuffer = await response.arrayBuffer();
    console.log(`Audio generated: ${audioBuffer.byteLength} bytes for ${text.length} chars`);

    // Sanity check: if audio is suspiciously small for the text length, something went wrong
    const minExpectedBytes = Math.min(text.length * 50, 10000); // Rough heuristic
    if (audioBuffer.byteLength < minExpectedBytes && text.length > 50) {
      console.error(`Audio too small: ${audioBuffer.byteLength} bytes for ${text.length} chars`);
      return new Response(
        JSON.stringify({ error: 'Voice generation returned incomplete audio. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(audioBuffer, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.byteLength.toString(),
      },
    });
    
  } catch (error) {
    console.error('Text-to-speech error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  }
});
