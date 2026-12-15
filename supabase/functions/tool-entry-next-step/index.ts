// tool-entry-next-step
// Takes a just-saved therapeutic tool entry and returns what the person gets
// back from their writing: what stands out, one helpful idea, something ready
// to use (a message, a calm sentence, a first step), a step for this week and
// one next step in the app. High-risk disclosures short-circuit the model and
// return a fixed, trauma-informed safety response.

import { THERA_CORE } from "../_shared/thera-persona.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { keywordRisk } from "../_shared/risk-keywords.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { buildTonePrompt } from "../_shared/tone.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Deterministic crisis scan now lives in ../_shared/risk-keywords.ts — the
// same historical-context-aware, self-harm + harm-to-others source of truth
// used by generate-focus-plan and check-in risk scanning.
function scanRisk(text: string) {
  return keywordRisk(text || "");
}

const SAFETY_RESPONSE = {
  reflection:
    "Thank you for writing that down. What you shared sounds serious, and you should not have to carry it alone.",
  next_step: {
    label: "See support available to you now",
    route: "/get-help",
  },
  severity: 4,
};

function flatten(entry: unknown, depth = 0): string {
  if (entry == null || depth > 3) return "";
  if (typeof entry === "string") return entry;
  if (typeof entry === "number" || typeof entry === "boolean") return String(entry);
  if (Array.isArray(entry)) return entry.map((v) => flatten(v, depth + 1)).join(" ");
  if (typeof entry === "object") {
    return Object.entries(entry as Record<string, unknown>)
      .map(([k, v]) => `${k}: ${flatten(v, depth + 1)}`)
      .join("; ");
  }
  return "";
}

// What the "ready to use" part should be for each kind of writing, so the
// person gets something practical back from what they wrote.
const READY_HINTS: Record<string, string> = {
  lonely_letter: 'a short, warm message (1-2 sentences) they could send to the person they named. If no person is named, a message to "someone you miss". label: "A message, ready to send"',
  anger_vent: 'one calm sentence they could say, starting with "I", built from what they vented. label: "A calm way to say it"',
  overthinking_reset: 'one decision and its first step, from what they wrote. label: "Your decision and first step"',
  spiralling_check: 'one grounded sentence that answers the worst-case thought with what is actually known. label: "What you actually know"',
  grief_letter: 'one way to keep the bond, taken from what they wrote (a ritual, a habit, a place). label: "A way to keep the bond"',
  moment_low: 'the single smallest next step for tonight, from what they wrote. label: "Your smallest next step"',
  numb_write: 'one small action linked to what they still care about. label: "One small thing to do"',
  faraway_anchors: 'one short sentence they can repeat that names where they are and that they are here now. label: "A sentence to come back to"',
  moment_ground_complete: 'one short plan for the next ten minutes, from what they wrote. label: "Your next ten minutes"',
  anxious_write: 'one action for the worry, or a set worry time, from what they wrote. label: "What to do with the worry"',
  cant_sleep_write: 'a short list (max 3 items) of what they wrote, parked for the morning. label: "Parked for the morning"',
};

const ROUTES = [
  "/journal/new", "/tools", "/check-in", "/thera", "/progress", "/get-help",
  "/moments/ground", "/tools/cold-reset",
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { data: authData, error: authErr } = await verifyJwt(req.headers.get("Authorization"));
    if (authErr || !authData.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = authData.user.id;

    const tensIp = ipPrefixFromRequest(req);
    const tensRlUser = await checkRateLimit(`tool-entry-next-step:user:${userId}`, 20, 60);
    const tensRlIp = await checkRateLimit(`tool-entry-next-step:ip:${tensIp}`, 60, 60);
    if (!tensRlUser.allowed || !tensRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const entryId = typeof body.entry_id === "string" ? body.entry_id : null;
    if (!entryId) {
      return new Response(JSON.stringify({ error: "entry_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: entry } = await supabase
      .from("user_tool_entries")
      .select("id, user_id, tool_type, entry_data")
      .eq("id", entryId)
      .maybeSingle();

    if (!entry || entry.user_id !== userId) {
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const text = flatten(entry.entry_data).slice(0, 1200);

    if (scanRisk(text)) {
      return new Response(JSON.stringify(SAFETY_RESPONSE), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const key = Deno.env.get("LOVABLE_API_KEY");
    const fallback: {
      reflection: string; next_step: { label: string; route: string }; severity: number;
      stands_out?: string; worth_knowing?: string; ready?: { label: string; text: string } | null; this_week?: string;
    } = {
      reflection: "Saved. Noticing this clearly is real work, even when it feels small.",
      next_step: { label: "Write a little more in your journal", route: "/journal/new" },
      severity: 1,
    };
    if (!key || !text.trim()) {
      return new Response(JSON.stringify(fallback), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // This function's response shape is always {reflection, next_step,
    // severity} - the caller doesn't check a "declined"/"source" marker
    // like other AI endpoints do - so a declined consent must resolve
    // through the same deterministic fallback used for "no key", not
    // requireAiConsent()'s differently-shaped response.
    const consent = await getAiConsent(supabase, userId);
    if (!consentAllows(consent, "personalization")) {
      return new Response(JSON.stringify(fallback), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: toneProfile } = await supabase
      .from("profiles")
      .select("tone_preferences, pronouns")
      .eq("id", userId)
      .maybeSingle();
    const tonePrompt = buildTonePrompt(toneProfile);

    const readyHint = READY_HINTS[entry.tool_type] ??
      'one short, practical thing they can use or keep, built from what they wrote. label: "Something to keep"';
    const system = `${THERA_CORE}

Right now you are responding after an exercise they just finished, so they get something useful back from what they wrote.
The user just saved an entry in the "${entry.tool_type}" exercise. Respond with ONLY JSON:
{"stands_out": string, "worth_knowing": string, "ready": {"label": string, "text": string}, "this_week": string, "next_step": {"label": string, "route": string}}
Rules:
- stands_out: 1-2 short sentences on what their writing shows, using their own words where possible. Specific, not generic. Never diagnose.
- worth_knowing: 1-2 short sentences with one helpful, true idea about the pattern in what they wrote (for example a common thinking trap, or why a feeling makes sense). No jargon.
- ready: ${readyHint}. text under 240 characters. label under 40 characters.
- this_week: one practical thing to carry on with this week, under 160 characters, starting with a verb.
- next_step: one concrete thing to do next in the app. label is under 60 characters and starts with a verb. route MUST be one of: ${ROUTES.join(", ")}.
- Warm and plain. No praise inflation, no breathing exercises as the answer. Simple English. No emojis.${tonePrompt}`;

    let result = fallback;
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: system },
            { role: "user", content: text },
          ],
          response_format: { type: "json_object" },
          temperature: 0.4,
        }),
      });
      if (res.status === 429 || res.status === 402) {
        return new Response(JSON.stringify(fallback), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
        const label = String(parsed?.next_step?.label ?? "").slice(0, 80);
        const route = ROUTES.includes(parsed?.next_step?.route) ? parsed.next_step.route : "/journal/new";
        const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
        const standsOut = str(parsed?.stands_out ?? parsed?.reflection, 400);
        if (standsOut && label) {
          const readyText = str(parsed?.ready?.text, 300);
          const readyLabel = str(parsed?.ready?.label, 60);
          result = {
            // "reflection" stays for older app versions that only read it.
            reflection: standsOut,
            stands_out: standsOut,
            worth_knowing: str(parsed?.worth_knowing, 400),
            ready: readyText && readyLabel ? { label: readyLabel, text: readyText } : null,
            this_week: str(parsed?.this_week, 200),
            next_step: { label, route },
            severity: 1,
          } as typeof result;
        }
      }
    } catch (e) {
      console.warn("tool-entry-next-step model call failed", e);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("tool-entry-next-step error", e);
    return new Response(JSON.stringify({ error: "internal_error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
