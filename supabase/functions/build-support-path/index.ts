import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import {
  buildFallbackPlan,
  COMPANION_LOOKUP,
  KNOWN_COMPANION_IDS,
  KNOWN_RESET_IDS,
  RESET_LOOKUP,
  type NeedType,
  type PathPlan,
} from "../_shared/focusPathFallback.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_LABEL = 120;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "No authorization header" }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const topItem = String(body.topItem ?? "").slice(0, 80);
    const topItemLabel = String(body.topItemLabel ?? "").slice(0, MAX_LABEL);
    const allSelected: string[] = Array.isArray(body.allSelected)
      ? body.allSelected.slice(0, 30).map((v: unknown) => String(v).slice(0, 80))
      : [];
    const intensity = Math.max(1, Math.min(10, Number(body.intensity) || 5));
    const needTypeRaw = String(body.needType ?? "make_sense");
    const needType: NeedType =
      needTypeRaw === "calm_body" || needTypeRaw === "be_heard" ? needTypeRaw : "make_sense";

    if (!topItem) return json({ error: "topItem required" }, 400);

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData } = await supabaseClient.auth.getUser();
    if (!userData.user) return json({ error: "Unauthorized" }, 401);

    // Rate limit
    const ip = ipPrefixFromRequest(req);
    const rlUser = await checkRateLimit(`build-support-path:user:${userData.user.id}`, 20, 60);
    const rlIp = await checkRateLimit(`build-support-path:ip:${ip}`, 60, 60);
    if (!rlUser.allowed || !rlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(rlUser.retryAfter, rlIp.retryAfter)),
        },
      });
    }

    const fallback = buildFallbackPlan({ topItem, topItemLabel, intensity, needType });

    if (!LOVABLE_API_KEY) return json(fallback);

    // Ask the model to refine the human copy. Structure stays fixed.
    const systemPrompt = `You are TheraLink, a clinical mental health companion. Tone: warm, plain English, second person, no emojis, no hustle language, no exclamation marks. Be physiological and grounded.

You will receive a deterministic plan with a chosen reset and companion. You MUST keep the same toolId and companion id. Only refine the human copy fields.

Respond with ONLY valid JSON:
{
  "acknowledgement": "1 sentence acknowledging what they named, max 110 chars",
  "insight": "1 sentence pattern reflection that helps them understand the feeling, max 160 chars",
  "resetWhy": "1 short sentence explaining why this 2-min reset fits, max 120 chars",
  "companionWhy": "1 short sentence explaining why this guided read fits, max 120 chars",
  "journalPrompt": "A short reflective second-person prompt, max 140 chars",
  "gentleNextStep": "1 warm sentence inviting them back tomorrow, max 120 chars"
}`;

    const userPrompt = `User said the loudest thing they're carrying is: "${topItemLabel || topItem}".
Intensity: ${intensity}/10. What they need: ${humanNeed(needType)}.
Other things they also selected: ${allSelected.length ? allSelected.slice(0, 8).join(", ") : "none"}.

Chosen reset (do not change): ${fallback.reset.title}
Chosen guided read (do not change): ${fallback.companion.title}`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiResp.ok) {
      console.error("AI error", aiResp.status, await aiResp.text().catch(() => ""));
      return json(fallback);
    }

    const aiData = await aiResp.json() as { choices?: Array<{ message?: { content?: string } }> };
    const raw = aiData.choices?.[0]?.message?.content ?? "";
    let refined: Record<string, string> = {};
    try {
      refined = JSON.parse(raw);
    } catch {
      return json(fallback);
    }

    const plan: PathPlan = {
      acknowledgement: cap(refined.acknowledgement, 110) || fallback.acknowledgement,
      insight: cap(refined.insight, 160) || fallback.insight,
      reset: {
        ...fallback.reset,
        why: cap(refined.resetWhy, 120) || fallback.reset.why,
      },
      companion: {
        ...fallback.companion,
        why: cap(refined.companionWhy, 120) || fallback.companion.why,
      },
      journalPrompt: cap(refined.journalPrompt, 140) || fallback.journalPrompt,
      circleTag: fallback.circleTag,
      gentleNextStep: cap(refined.gentleNextStep, 120) || fallback.gentleNextStep,
    };

    // Final safety: ensure the resolved ids are still in the known set.
    if (!KNOWN_RESET_IDS.includes(plan.reset.toolId)) plan.reset = fallback.reset;
    if (!KNOWN_COMPANION_IDS.includes(plan.companion.id)) plan.companion = fallback.companion;

    void RESET_LOOKUP;
    void COMPANION_LOOKUP;

    return json(plan);
  } catch (err) {
    console.error("build-support-path error", err);
    return json({ error: "Internal error" }, 500);
  }
});

function humanNeed(n: NeedType): string {
  if (n === "calm_body") return "calm the body";
  if (n === "be_heard") return "feel heard";
  return "make sense of it";
}

function cap(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

function json(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
