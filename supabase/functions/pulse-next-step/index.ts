// Thera Pulse — conversational next-step engine.
// Given the user's most recent pulse answer, returns either a follow-up
// question (with dynamic controls) or a closing action CTA. Uses Lovable AI
// Gateway with a deterministic fallback so the card is never a dead end.
import { createClient } from 'npm:@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type LastResponse = {
  question_key: string;
  question: string;
  answer_value?: number | null;
  answer_label?: string | null;
};

type FollowUp = {
  text: string;
  question_key: string;
  kind: 'scale' | 'buttons' | 'chips';
  options?: { label: string; value?: number; tags?: string[] }[];
  scale?: { min: number; max: number; low: string; high: string };
};

type ClosingAction = {
  label: string;
  route: string;
  kind: 'breathing' | 'reflection' | 'journal' | 'thera' | 'continue';
  copy?: string;
};

type NextStep = { followUp: FollowUp | null; closingAction: ClosingAction };

const FALLBACK_FOLLOWUPS: Record<string, FollowUp> = {
  mood_now: {
    text: 'What best describes what is under it?',
    question_key: 'mood_now_reason',
    kind: 'chips',
    options: [
      { label: 'Something happened', tags: ['event'] },
      { label: 'Tired body', tags: ['body', 'sleep'] },
      { label: 'A relationship', tags: ['connection'] },
      { label: 'Work / study', tags: ['work'] },
      { label: 'Not sure', tags: ['unknown'] },
    ],
  },
  stress_now: {
    text: 'Where do you feel it most right now?',
    question_key: 'stress_body',
    kind: 'chips',
    options: [
      { label: 'Chest', tags: ['chest'] },
      { label: 'Shoulders', tags: ['shoulders'] },
      { label: 'Stomach', tags: ['stomach'] },
      { label: 'Head', tags: ['head'] },
      { label: 'Everywhere', tags: ['diffuse'] },
    ],
  },
  energy_now: {
    text: 'What would help most in the next hour?',
    question_key: 'energy_need',
    kind: 'chips',
    options: [
      { label: 'Rest', tags: ['rest'] },
      { label: 'Movement', tags: ['movement'] },
      { label: 'Food or water', tags: ['fuel'] },
      { label: 'Fresh air', tags: ['outside'] },
      { label: 'Company', tags: ['connection'] },
    ],
  },
};

const DEFAULT_CLOSING: ClosingAction = {
  label: 'Talk to Thera',
  route: '/support-chat?from=pulse',
  kind: 'thera',
  copy: 'Want to unpack this together?',
};

function pickClosingByAnswer(last: LastResponse): ClosingAction {
  const v = typeof last.answer_value === 'number' ? last.answer_value : null;
  if (v !== null && v <= 3) {
    return {
      label: 'Try a 2-minute reset',
      route: '/emergency-calm?from=pulse',
      kind: 'breathing',
      copy: 'A short reset can soften the intensity.',
    };
  }
  if (v !== null && v >= 8) {
    return {
      label: 'Capture this in your journal',
      route: '/journal?compose=1&from=pulse',
      kind: 'journal',
      copy: 'Worth remembering how this feels.',
    };
  }
  return DEFAULT_CLOSING;
}

async function callGateway(payload: unknown, key: string): Promise<NextStep | null> {
  try {
    const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Lovable-API-Key': key,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.error('gateway error', res.status, await res.text().catch(() => ''));
      return null;
    }
    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(String(raw).replace(/^```json\s*|\s*```$/g, ''));
    return parsed as NextStep;
  } catch (e) {
    console.error('gateway parse failed', e);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const authHeader = req.headers.get('Authorization') || '';
    const jwt = authHeader.replace(/^Bearer\s+/i, '');
    if (!jwt) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const url = Deno.env.get('SUPABASE_URL')!;
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const authClient = createClient(url, anon);
    const { data: claimsData } = await authClient.auth.getClaims(jwt);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (!userId) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const body = await req.json().catch(() => ({}));
    const last: LastResponse = body?.lastResponse ?? {};
    const step: number = Number(body?.step ?? 0);

    // Gather short context for personalization
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const [{ data: recent }, { data: checkins }] = await Promise.all([
      admin.from('pulse_responses').select('question_key, answer_value, answer_label, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(15),
      admin.from('check_ins').select('mood, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(3),
    ]);

    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    let next: NextStep | null = null;

    if (lovableKey && step < 2) {
      const system = `You are Thera Pulse, a warm micro check-in inside a mental health app. You just received one answer from the user; decide the next step in this short conversation (max 2 follow-ups total).

Return STRICT JSON with this shape:
{
  "followUp": {
    "text": "short compassionate question (<= 90 chars)",
    "question_key": "snake_case_key",
    "kind": "chips" | "scale" | "buttons",
    "options": [{ "label": "short", "tags": ["one","two"] }],   // for chips/buttons
    "scale": { "min": 1, "max": 10, "low": "…", "high": "…" }   // for scale
  } | null,
  "closingAction": {
    "label": "CTA text",
    "route": "/support-chat?from=pulse" | "/emergency-calm?from=pulse" | "/journal?compose=1&from=pulse" | "/reflect/new?from=pulse" | "/check-in?from=pulse",
    "kind": "breathing" | "reflection" | "journal" | "thera" | "continue",
    "copy": "one supportive line under the CTA (<= 90 chars)"
  }
}

Rules:
- If step is already >= 1, set followUp to null and return only a closingAction.
- Reference the user's pattern only when relevant.
- Never diagnose; use plain, warm, non-clinical language.
- Chips: 3-5 short options.
- Scale: 1-10 with clear low/high anchors.`;

      const user = JSON.stringify({
        step,
        lastResponse: last,
        recentResponses: (recent ?? []).slice(0, 10),
        recentMoods: checkins ?? [],
      });

      next = await callGateway({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.6,
      }, lovableKey);
    }

    if (!next || (!next.followUp && !next.closingAction)) {
      const fu = step === 0 ? (FALLBACK_FOLLOWUPS[last.question_key] ?? null) : null;
      next = { followUp: fu, closingAction: pickClosingByAnswer(last) };
    }

    return new Response(JSON.stringify(next), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({
      followUp: null,
      closingAction: DEFAULT_CLOSING,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
