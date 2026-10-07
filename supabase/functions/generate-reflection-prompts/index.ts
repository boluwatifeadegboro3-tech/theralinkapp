
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
// Reflection Mode prompt generator.
// Handles three stages: initial question, follow-up, and title.
// Stage 'question' reads life_context + recent check-ins.
// Stage 'followup' reads q1+a1 and goes one layer deeper.
// Stage 'title' produces a short Cormorant-italic title for the saved entry.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const FALLBACK_BY_CONTEXT: Record<string, string> = {
  grief: "What's been the hardest part of today?",
  loss: "What's been the hardest part of today?",
  burnout: "What did you give your energy to today that you wish you hadn't?",
  exhausted: "What did you give your energy to today that you wish you hadn't?",
  anxiety: "What's the thought that keeps coming back?",
  anxious: "What's the thought that keeps coming back?",
  relationship: "What do you wish they understood?",
  family: "What do you wish they understood?",
  work: "What part of today are you still carrying?",
};
const FALLBACK_DEFAULT = "What's been sitting with you today?";

function fallbackQuestion(lifeContext: string[]): string {
  const hay = lifeContext.map((s) => String(s).toLowerCase()).join(' ');
  for (const [k, q] of Object.entries(FALLBACK_BY_CONTEXT)) {
    if (hay.includes(k)) return q;
  }
  return FALLBACK_DEFAULT;
}

async function callLLM(system: string, user: string, jsonShape: string): Promise<any | null> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return null;
  try {
    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: `${system}\n\nReturn STRICT JSON: ${jsonShape}` },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (!resp.ok) return null;
    const j = await resp.json();
    const raw = j?.choices?.[0]?.message?.content;
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: ud } = await verifyJwt(req.headers.get('Authorization'));
    const user = ud?.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const grpIp = ipPrefixFromRequest(req);
    const grpRlUser = await checkRateLimit(`generate-reflection-prompts:user:${user.id}`, 30, 60);
    const grpRlIp = await checkRateLimit(`generate-reflection-prompts:ip:${grpIp}`, 80, 60);
    if (!grpRlUser.allowed || !grpRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const stage = body?.stage as 'question' | 'followup' | 'title';
    const language = typeof body?.language === 'string' ? body.language : null;
    const languageInstruction = buildLanguageInstruction(language);
    const admin = createClient(SUPABASE_URL, SERVICE);

    // Every stage below already falls back to a deterministic question/title
    // when the AI call returns null (no key, gateway error, bad JSON) - a
    // declined consent is routed through that exact same path instead of a
    // "declined" marker, since none of these responses carry one.
    const grpConsent = await getAiConsent(admin, user.id);
    const grpAiAllowed = consentAllows(grpConsent, "personalization");

    if (stage === 'question') {
      const { data: profile } = await admin
        .from('profiles')
        .select('life_experiences,custom_focus_areas,nickname')
        .eq('id', user.id)
        .maybeSingle();
      const { data: checkIns } = await admin
        .from('check_ins')
        .select('mood_int,feeling_tags,reflection_text,created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      const lifeFlat: string[] = [];
      const le = profile?.life_experiences;
      if (Array.isArray(le)) {
        for (const g of le) {
          if (typeof g === 'string') lifeFlat.push(g);
          else if (g && typeof g === 'object') {
            if (Array.isArray((g as any).items)) {
              for (const it of (g as any).items) {
                if (typeof it === 'string') lifeFlat.push(it);
                else if (it?.id) lifeFlat.push(String(it.id));
              }
            }
            if ((g as any).id) lifeFlat.push(String((g as any).id));
          }
        }
      }
      const customAreas = (profile?.custom_focus_areas as string[] | null) ?? [];

      const sys = `You are Theralink. Write ONE short, specific reflective question for the user to answer right now in Reflection Mode.

Rules:
- Anchor in their life_context first; touch their recent mood/tags only if it sharpens the question.
- One question only. 6–14 words. Plain English. Second person. No clinical jargon, no preaching.
- Never offer advice or a "tip". Never start with "Can you" or "Would you like".
- If life_context includes grief/loss: lean toward today's hardest part.
- If burnout/exhausted: lean toward energy given vs received.
- If anxiety/overthinking: lean toward the thought that keeps returning.
- If relationship/family: lean toward what they wish was understood.${languageInstruction}`;

      const usr = JSON.stringify({
        life_context: lifeFlat,
        custom_areas: customAreas,
        recent_check_ins: checkIns ?? [],
      }, null, 2);

      const out = grpAiAllowed ? await callLLM(sys, usr, `{"question": "the question"}`) : null;
      const question = typeof out?.question === 'string' && out.question.trim().length > 0
        ? out.question.trim()
        : fallbackQuestion([...lifeFlat, ...customAreas]);

      return new Response(JSON.stringify({ question }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (stage === 'followup') {
      const q1 = String(body?.q1 ?? '').slice(0, 400);
      const a1 = String(body?.a1 ?? '').slice(0, 4000);
      const sys = `You are Theralink. Read the user's first question and their actual answer. Write ONE deeper follow-up question that goes a layer further.

Rules:
- Do NOT repeat the original question. Do NOT offer advice or interpretation.
- Reference what they actually wrote (a person, a feeling, a moment), without quoting them.
- 6–14 words. Warm, curious, second person. Plain English.${languageInstruction}`;
      const out = grpAiAllowed ? await callLLM(sys, `Q1: ${q1}\nA1: ${a1}`, `{"question": "the question"}`) : null;
      const question = typeof out?.question === 'string' && out.question.trim().length > 0
        ? out.question.trim()
        : 'What part of that feels most alive right now?';
      return new Response(JSON.stringify({ question }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (stage === 'title') {
      const sys = `You are Theralink. Write a short, evocative title for a private reflection. 2–5 words. No quotes. No emoji. Sentence case. Not generic ("Reflection", "Entry"). Examples: "A Tuesday thought", "Before bed", "The thing about work".${languageInstruction}`;
      const usr = `Q1: ${String(body?.q1 ?? '').slice(0, 200)}\nA1: ${String(body?.a1 ?? '').slice(0, 1200)}\nQ2: ${String(body?.q2 ?? '').slice(0, 200)}\nA2: ${String(body?.a2 ?? '').slice(0, 1200)}`;
      const out = grpAiAllowed ? await callLLM(sys, usr, `{"title": "the title"}`) : null;
      const title = typeof out?.title === 'string' && out.title.trim().length > 0
        ? out.title.trim().replace(/^["']|["']$/g, '').slice(0, 60)
        : 'A reflection';
      return new Response(JSON.stringify({ title }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "unknown stage" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
