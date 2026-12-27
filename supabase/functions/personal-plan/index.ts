// personal-plan
// Writes one person's 4-week plan from their own words: the four weeks, each
// day's step, an easier step on a hard day, and the look back each week. The
// written plans in the app are the method it follows. Crisis words never get a
// step: {crisis:true} sends the app to human help. Anything that goes wrong
// returns {} and the app uses its written plan. Nothing is stored here.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import {
  cleanReview, cleanStep, cleanWeeks, planNeedsHelp, planSystemPrompt, planUserPrompt, readRequest, safePast,
} from "../_shared/personal-plan.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const WATCHDOG_MS = 20000;
// The second is asked only when the first is refused (a retired model, for example).
const MODELS = ["google/gemini-3.8-flash", "google/gemini-2.5-flash"];

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", ...extra } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth } = await verifyJwt(req.headers.get("Authorization"));
    if (!auth?.user) return json({ error: "Unauthorized" }, 401);

    const rl = await checkRateLimit(`personal-plan:user:${auth.user.id}`, 40, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429, { "Retry-After": String(rl.retryAfter) });

    const request = readRequest(await req.json().catch(() => null));
    if (!request) return json({ error: "Invalid request" }, 400);
    if (planNeedsHelp(request)) return json({ crisis: true });
    const { past, latestFlagged } = safePast(request.past);
    // Nothing of their own to work from, or a newest note that needs a person rather than a step.
    if (latestFlagged || !(request.story || request.goal || request.when)) return json({});

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({});
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    if (!consentAllows(await getAiConsent(admin, auth.user.id), "ai")) return json({});

    const messages = [
      { role: "system", content: planSystemPrompt(request.kind) + buildLanguageInstruction(request.language || undefined) },
      { role: "user", content: planUserPrompt({ ...request, past }) },
    ];
    const controller = new AbortController();
    const watchdog = setTimeout(() => controller.abort(), WATCHDOG_MS);
    let answer: unknown = null;
    try {
      for (const model of MODELS) {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          signal: controller.signal,
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, messages, response_format: { type: "json_object" } }),
        });
        if (!res.ok) {
          console.warn("personal-plan refused", model, res.status);
          if (res.status === 402 || res.status === 429) break;
          continue;
        }
        const data = await res.json();
        try { answer = JSON.parse(data?.choices?.[0]?.message?.content ?? "null"); } catch { answer = null; }
        break;
      }
    } catch (e) {
      console.warn("personal-plan watchdog/error", e instanceof Error ? e.name : "unknown");
      return json({});
    } finally {
      clearTimeout(watchdog);
    }
    if (!answer || typeof answer !== "object") return json({});
    if ((answer as { unsafe?: unknown }).unsafe === true) return json({ crisis: true });

    if (request.kind === "outline") return json({ weeks: cleanWeeks(answer) });
    if (request.kind === "review") return json({ review: cleanReview(answer) });
    return json({ step: cleanStep(answer, [request.story, request.goal, request.when, ...past.map((p) => p.note)]) });
  } catch (err) {
    console.error("personal-plan error", err instanceof Error ? err.message : "unknown");
    return json({});
  }
});
