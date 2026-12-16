// custom-moment
// "Make your own Moment": turns one or two sentences about what is going on
// into 3-6 short, practical Moment steps (choice / write / do) that the app
// renders with the same step engine as every other Moment. Crisis language
// never gets steps: it returns {crisis:true} so the app points to human help.
// Any failure returns {} and the app uses its own practical fallback steps.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { scanForCrisisLanguage } from "../_shared/risk-keywords.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const WATCHDOG_MS = 12000;
const MAX_ABOUT = 300;

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", ...extra } });

const SYSTEM = `You build a short guided "Moment" for someone going through something right now. They describe it in a sentence or two.
Rules:
- Real-life problems get practical, situation-specific steps. Never make breathing the answer. Only include one body-settling step if they describe a body symptom (racing heart, shaking, panic, cannot sleep).
- Every step must be about THEIR situation. Use the people, places, dates and words they gave (e.g. "your landlord", "Friday's exam", "your sister"). A step that would fit anyone's problem is wrong.
- 4 or 5 steps. Step 1 is a "choice" that asks the most useful question about their exact situation, with 3 or 4 short options in their words. Never use generic options such as "I do not know what to do", "It is out of my control" or "How I feel about it".
- Each later step should follow from step 1: what to find out, what to say, who to ask, what to do first.
- Include 1 or 2 "write" steps that ask for something concrete and useful (a plan, words to say, the first move), never open-ended journaling.
- Use "do" for a short action they can take now; give "seconds" (20-120) only if it is a timed action.
- The last step is the smallest next step they can take today.
- Plain, warm, direct language. Short sentences. No emoji, no diagnosis, no medical or legal advice beyond "check with a professional". Never promise outcomes.
- label: max 6 words. body: max 2 short sentences. options: max 6 words each. placeholder: a sentence starter.
- title: 2-4 words naming their situation, e.g. "Landlord notice".
Example. They wrote: "My landlord says I have to move out by the end of the month and I can't afford anywhere else."
Good step 1: {"kind":"choice","label":"What worries you most?","body":"Pick any that fit.","options":["Finding somewhere I can afford","Whether the notice is legal","Moving costs","Telling my family"]}
Good write step: {"kind":"write","label":"Check the notice","body":"Find the date on the notice and how it was given. That decides your rights.","placeholder":"The notice says I must leave by…"}
Return JSON only: {"title":string,"steps":[{"kind":"choice"|"write"|"do","label":string,"body":string,"options"?:string[],"placeholder"?:string,"seconds"?:number}]}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: authData } = await verifyJwt(req.headers.get("Authorization"));
    if (!authData?.user) return json({ error: "Unauthorized" }, 401);

    const rl = await checkRateLimit(`custom-moment:user:${authData.user.id}`, 15, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429, { "Retry-After": String(rl.retryAfter) });

    const body = await req.json().catch(() => ({}));
    const language = typeof body?.language === "string" ? body.language : undefined;
    const about = typeof body?.about === "string" ? body.about.replace(/\s+/g, " ").trim().slice(0, MAX_ABOUT) : "";
    if (!about) return json({});
    if (scanForCrisisLanguage(about).flagged) return json({ crisis: true });

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({});

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const consent = await getAiConsent(admin, authData.user.id);
    if (!consentAllows(consent, "ai")) return json({});

    const controller = new AbortController();
    const watchdog = setTimeout(() => controller.abort(), WATCHDOG_MS);
    let res: Response;
    try {
      res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: SYSTEM + buildLanguageInstruction(language) },
            { role: "user", content: `What is going on: ${about}` },
          ],
          response_format: { type: "json_object" },
        }),
      });
    } catch (e) {
      console.warn("custom-moment watchdog/error", e);
      return json({});
    } finally {
      clearTimeout(watchdog);
    }
    if (!res.ok) return json({});

    const data = await res.json();
    let parsed: unknown = null;
    try { parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "null"); } catch { parsed = null; }
    if (!parsed || typeof parsed !== "object") return json({});
    // The app validates every field again before rendering.
    const p = parsed as { title?: unknown; steps?: unknown };
    return json({ title: typeof p.title === "string" ? p.title.slice(0, 48) : "", steps: Array.isArray(p.steps) ? p.steps.slice(0, 6) : [] });
  } catch (err) {
    console.error("custom-moment error", err);
    return json({});
  }
});
