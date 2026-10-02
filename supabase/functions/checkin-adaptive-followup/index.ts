// Adaptive check-in follow-up engine.
//
// Given the check-in category that just triggered (a rule-based decision
// made client-side — this function never decides WHETHER to probe, only
// HOW to phrase one gentle follow-up question), returns a single
// renderable follow-up or null. Modeled directly on pulse-next-step's
// proven shape (deterministic fallback tree, hard depth cap, same
// FollowUp render contract) but kept as its own function rather than
// reused directly: pulse-next-step is scoped to the separate "Thera
// Pulse" mini-flow and its own pulse_responses table, a different data
// model from the main check-in's check_in_dimensions.
import { createClient } from 'npm:@supabase/supabase-js@2.45.0';
import { verifyJwt } from '../_shared/auth.ts';
import { requireAiConsent } from '../_shared/ai-consent.ts';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type FollowUp = {
  text: string;
  question_key: string;
  kind: 'scale' | 'buttons' | 'chips';
  options?: { label: string; value?: string }[];
  scale?: { min: number; max: number; low: string; high: string };
};

type Signals = {
  moods?: string[];
  contextTags?: string[];
  openingText?: string | null;
  patternNote?: string | null;
};

type AdaptiveFollowUpResult = { followUp: FollowUp | null; reasoning_tag: string | null };

// A gentle, always-available deterministic question per category — used
// whenever AI is unavailable, declined, times out, or the depth cap is
// reached. Never a dead end.
const FALLBACK_FOLLOWUPS: Record<string, FollowUp> = {
  energy_activation: {
    text: 'Is it more that you feel worn out, or restless and on edge?',
    question_key: 'energy_quality',
    kind: 'chips',
    options: [
      { label: 'Worn out' }, { label: 'Restless' }, { label: 'Both' }, { label: 'Neither, really' },
    ],
  },
  sleep_rest: {
    text: 'Was it more trouble falling asleep, staying asleep, or just not feeling rested?',
    question_key: 'sleep_pattern',
    kind: 'chips',
    options: [
      { label: 'Falling asleep' }, { label: 'Staying asleep' }, { label: 'Woke too early' }, { label: 'Just not rested' },
    ],
  },
  cognitive: {
    text: 'Is your mind more stuck going over the same thing, or is it hard to focus at all?',
    question_key: 'cognitive_pattern',
    kind: 'chips',
    options: [
      { label: 'Going over the same thing' }, { label: 'Hard to focus' }, { label: 'Hard to decide things' }, { label: 'Not sure' },
    ],
  },
  functioning: {
    text: 'Which has felt hardest to keep up with?',
    question_key: 'functioning_area',
    kind: 'chips',
    options: [
      { label: 'Work or study' }, { label: 'Everyday tasks' }, { label: 'Being around people' }, { label: 'Nothing in particular' },
    ],
  },
  social_relational: {
    text: 'Is this more about feeling disconnected, or tension with someone specific?',
    question_key: 'social_pattern',
    kind: 'chips',
    options: [
      { label: 'Feeling disconnected' }, { label: 'Tension with someone' }, { label: 'Both' }, { label: 'Neither' },
    ],
  },
  physical: {
    text: 'Where in your body are you noticing something today?',
    question_key: 'physical_location',
    kind: 'chips',
    options: [
      { label: 'Chest' }, { label: 'Stomach' }, { label: 'Head' }, { label: 'Shoulders/back' }, { label: 'Elsewhere' },
    ],
  },
  coping_behaviour: {
    text: 'What have you been doing to get through it?',
    question_key: 'coping_action',
    kind: 'chips',
    options: [
      { label: 'Pushing through' }, { label: 'Taking a step back' }, { label: 'Talking to someone' }, { label: 'Not much yet' },
    ],
  },
};

async function callGateway(payload: unknown, key: string, signal: AbortSignal): Promise<AdaptiveFollowUpResult | null> {
  try {
    const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Lovable-API-Key': key },
      body: JSON.stringify(payload),
      signal,
    });
    if (!res.ok) {
      console.error('checkin-adaptive-followup gateway error', res.status, await res.text().catch(() => ''));
      return null;
    }
    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content;
    if (!raw) return null;
    return JSON.parse(String(raw).replace(/^```json\s*|\s*```$/g, '')) as AdaptiveFollowUpResult;
  } catch (e) {
    console.error('checkin-adaptive-followup gateway call failed', e);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization') || '';
    const { data: { user }, error: authError } = await verifyJwt(authHeader);
    if (authError || !user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const cafIp = ipPrefixFromRequest(req);
    const cafRlUser = await checkRateLimit(`checkin-adaptive-followup:user:${user.id}`, 20, 60);
    const cafRlIp = await checkRateLimit(`checkin-adaptive-followup:ip:${cafIp}`, 60, 60);
    if (!cafRlUser.allowed || !cafRlIp.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const consentDenied = await requireAiConsent(supabase, user.id, 'personalization', corsHeaders);
    if (consentDenied) return consentDenied;

    const body = await req.json().catch(() => ({}));
    const category: string = String(body?.category ?? '');
    const signals: Signals = body?.signals ?? {};
    const step: number = Number(body?.step ?? 0);
    const fallback = FALLBACK_FOLLOWUPS[category] ?? null;

    // Hard depth cap: at most 2 AI-generated follow-ups per check-in
    // session, matching pulse-next-step's cap and the "least burden"
    // principle — beyond this, the flow relies on the deterministic
    // fallback or the user's own "ask me more" choice, never another
    // AI-composed question.
    if (step >= 2) {
      return new Response(JSON.stringify({ followUp: null, reasoning_tag: 'depth_cap_reached' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    let result: AdaptiveFollowUpResult | null = null;

    if (lovableKey && category) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      try {
        const system = `You are a gentle follow-up-question writer inside Theralink, a mental wellbeing app. A rule-based system has already decided a category is worth a brief follow-up during someone's check-in; your ONLY job is to phrase ONE short, warm, specific follow-up question for that category, grounded in what they've already said. You never decide whether to ask, only how to phrase it well.

Return STRICT JSON:
{
  "followUp": {
    "text": "one short, warm question (<= 100 chars)",
    "question_key": "snake_case_key",
    "kind": "chips" | "scale" | "buttons",
    "options": [{ "label": "short option" }],
    "scale": { "min": 1, "max": 5, "low": "...", "high": "..." }
  } | null,
  "reasoning_tag": "short snake_case label for why this was asked"
}

Rules:
- Never diagnose, never say "you have X" or name a disorder.
- Never ask about anything unrelated to the given category.
- Plain, warm, non-clinical language, second person.
- chips/buttons: 3-5 short options, always include a neutral escape option like "Not sure" or "Something else".
- If nothing sensible can be asked, return followUp: null.`;

        const userMsg = JSON.stringify({ category, signals, step });

        result = await callGateway({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: userMsg },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.6,
        }, lovableKey, controller.signal);
      } finally {
        clearTimeout(timeout);
      }
    }

    if (!result || (!result.followUp && !result.reasoning_tag)) {
      result = { followUp: fallback, reasoning_tag: fallback ? `${category}_fallback` : null };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('checkin-adaptive-followup error', e);
    return new Response(JSON.stringify({ followUp: null, reasoning_tag: null }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
