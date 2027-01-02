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
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { voiceInLanguage } from "../_shared/email-voice.ts";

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

const safetyResponse = (say: (english: string) => string) => ({
  reflection: say("Thank you for writing that down. What you shared sounds serious, and you should not have to carry it alone."),
  next_step: { label: say("See the support available to you"), route: "/get-help" },
  severity: 4,
});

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
  after_argument_step: "one calm opening line they could use to reconnect or repair, from what they wrote. If what they wrote shows fear of this person, do not write words to say: tell them to talk to someone who knows about this, through Get help now. label: \"A way to open the conversation\"",
  all_or_nothing_middle: "one \"middle\" version of the task they wrote about, something between perfect and nothing. label: \"Your middle option\"",
  ashamed_kind_words: "one kind sentence they could say to themselves, as they would to a friend, from what they wrote. label: \"Words to keep\"",
  ask_for_help_words: "a short, plain message asking for the help they named, ready to send. label: \"Your request, ready to send\"",
  control_circle: "one action inside their control, from what they wrote. label: \"What you can do\"",
  disappointing_people_check: "one honest, kind sentence they could say to the person, from what they wrote. label: \"What you could say\"",
  dreading_one_step: "the single first step of the thing they dread, small enough to start now. label: \"Your first step\"",
  ex_unsent_message: "one short sentence they can keep for themselves instead of sending, from what they wrote. label: \"A sentence to keep for you\"",
  ex_whole_picture: "one honest reminder that keeps the whole picture in view: what was not good, or how little they really know about this person, from what they wrote. Never assume that they were ever together. label: \"A reminder for hard moments\"",
  exam_nerves_focus: "a short study plan for the next hour (max 3 items), from what they wrote. label: \"Your next hour\"",
  fear_of_failure_step: "one small, brave step and what \"good enough\" looks like, from what they wrote. label: \"Your brave step\"",
  feeling_stuck_step: "one tiny move that gets things going again, from what they wrote. label: \"Your tiny move\"",
  guilty_repair: "one sentence to make amends, or one repair action, from what they wrote. label: \"A way to put it right\"",
  heartbreak_kind_thing: "one kind thing to do for themselves today, from what they wrote. label: \"Something kind for today\"",
  homesick_connection: "a short message to someone from home, ready to send, from what they wrote. label: \"A message home\"",
  jealous_wish: "one small step towards what the jealousy shows they want, from what they wrote. If they wrote about fear of losing someone, give one calm sentence they could say instead, that accuses nobody and never suggests checking a phone. label: \"A step towards what you want\"",
  life_figured_out_values: "one small action this week that fits the value they named. label: \"One step that fits you\"",
  not_enough_done_list: "a short list (max 3) of what they did manage, from what they wrote. label: \"What you did do\"",
  overthinking_rest: "one way to rest the mind tonight, from what they wrote. label: \"Rest for your mind\"",
  rest_guilt_permission: "one short sentence of permission to rest, from what they wrote. label: \"Your permission to rest\"",
  custom_moment: "the single most practical next step for the situation they described, from what they wrote. label: \"Your next step\"",
  restless_next_step: "one physical action to use up the restless energy, from what they wrote. label: \"Your next move\"",
  saying_no_words: "a short, polite way to say no, from what they wrote. label: \"Your words for saying no\"",
  self_doubt_reframe: "one fair, evidence-based sentence about themselves, from what they wrote. label: \"A fairer view\"",
  self_kindness_reply: "one kind reply to their harsh thought, as they would say it to a friend. label: \"Your kind reply\"",
  starting_again_plan: "one small next step to start again, from what they wrote. label: \"Your next step\"",
  tearful_name_it: "one sentence naming what the tears are about and one gentle thing to do next. label: \"What you need now\"",
  worst_best_likely: "the most likely outcome and one thing to do about it, from what they wrote. label: \"What is most likely, and your step\"",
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
  no_reply: "what they will go back to doing while they wait, from what they wrote. Never guess why the other person has not answered, and never say that everything is fine. If they are worried that someone is in danger, tell them to reach that person, or someone near them, now. label: \"While you wait\"",
  switch_off_work: 'their note for tomorrow, from what they wrote: the thing that is still at work, the first step and when. End with the evening thing they chose, if they wrote one. Never tell them to do any of it tonight. label: "Written down for tomorrow"',
  about_to_snap: 'one calm sentence they could say when they go back, from the need they wrote. It begins with "I", blames nobody, and never repeats an insult from the message they did not send. Never advise shouting, hitting something or sending that message. If they may be afraid of the other person, do not write words to say to them; suggest Get help now. label: "Words for when you go back"',
  waiting_for_news: 'their plan for the wait, from what they wrote: the day they will know, who they will ring if not, and when they will look. Never guess what the answer will be. label: "Your plan for the wait"',
  bad_dream_note: 'their line for the morning, said back kindly in one sentence. Never describe or explain the dream. label: "For the morning"',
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
    const language = typeof body.language === "string" ? body.language : null;
    const { say } = voiceInLanguage(language);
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
      return new Response(JSON.stringify(safetyResponse(say)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const key = Deno.env.get("LOVABLE_API_KEY");
    const fallback: {
      reflection: string; next_step: { label: string; route: string }; severity: number;
      stands_out?: string; worth_knowing?: string; ready?: { label: string; text: string } | null; this_week?: string;
    } = {
      reflection: say("Saved. Noticing this clearly is real work, even when it feels small."),
      next_step: { label: say("Write a little more in your journal"), route: "/journal/new" },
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

    // The exercise name is saved by the person, so only a plain name may reach the instructions.
    const exerciseName = /^[a-z0-9_-]{1,60}$/i.test(String(entry.tool_type ?? "")) ? String(entry.tool_type) : "exercise";
    const readyHint = (Object.hasOwn(READY_HINTS, exerciseName) ? READY_HINTS[exerciseName] : undefined) ??
      'one short, practical thing they can use or keep, built from what they wrote. label: "Something to keep"';
    const system = `${THERA_CORE}

Right now you are responding after an exercise they just finished, so they get something useful back from what they wrote.
The user just saved an entry in the "${exerciseName}" exercise. Respond with ONLY JSON:
{"stands_out": string, "worth_knowing": string, "ready": {"label": string, "text": string}, "this_week": string, "next_step": {"label": string, "route": string}}
Rules:
- stands_out: 1-2 short sentences on what their writing shows, using their own words where possible. Specific, not generic. Never diagnose.
- worth_knowing: 1-2 short sentences with one helpful, true idea about the pattern in what they wrote (for example a common thinking trap, or why a feeling makes sense). No jargon.
- ready: ${readyHint}. text under 240 characters. label under 40 characters.
- this_week: one practical thing to carry on with this week, under 160 characters, starting with a verb.
- next_step: one concrete thing to do next in the app. label is under 60 characters and starts with a verb. route MUST be one of: ${ROUTES.join(", ")}.
- Warm and plain. No praise inflation, no breathing exercises as the answer. Simple words. No emojis.${tonePrompt}${buildLanguageInstruction(language, "Every text value is in that language, including both labels, which are given to you in English. The JSON keys and the route stay exactly as they are.")}`;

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
