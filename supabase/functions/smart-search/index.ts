// smart-search
// Matches what someone types ("my boyfriend left and I can't focus at work")
// to the Moments, Library reads and exercises that fit it best, by meaning
// rather than exact words. The app sends its own catalog of real items and
// the model may only choose keys from it; the app validates them again.
// Crisis language returns {crisis:true} so the app points to human help.
// Any failure returns {} and the app keeps its instant keyword results.
// The typed words are never stored. With mode "options" it instead matches
// a written-in "Something else" answer to a Moment question's options.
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
const WATCHDOG_MS = 9000;
const MAX_QUERY = 200;
const MAX_ITEMS = 260;

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", ...extra } });

const SYSTEM = `You help someone find the right help inside a wellbeing app. They type what is going on in their own words.
You get a catalog of items, one per line: key | kind | title | what it is for. Kinds: moment (short guided steps for right now), read (a short Library read), exercise (a Toolkit exercise).
Rules:
- Choose up to 4 keys from the catalog that fit their exact situation best, best first. Only use keys that appear in the catalog.
- Prefer a moment first when one fits what they are going through right now.
- Real-life problems get practical help. Do not choose breathing or relaxation exercises unless they describe a body symptom (racing heart, panic, shaking, cannot sleep).
- "why": one short plain sentence (max 12 words) saying why it fits them, e.g. "For the urge to text them back." No emoji, no diagnosis.
Return JSON only: {"results":[{"key":string,"why":string}]}`;

// Mode "options": inside a Moment, someone wrote their own answer to a
// choice question. Pick which of the offered options mean the same thing.
const SYSTEM_OPTIONS = `Someone answered a multiple-choice question in their own words instead of tapping an option.
You get the question's options, one per line: key | option text.
Choose the keys whose meaning matches what they wrote (0 to 2 keys, best first). If nothing really matches, return an empty list. Only use keys that appear in the list.
Return JSON only: {"results":[{"key":string}]}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: authData } = await verifyJwt(req.headers.get("Authorization"));
    if (!authData?.user) return json({ error: "Unauthorized" }, 401);

    const rl = await checkRateLimit(`smart-search:user:${authData.user.id}`, 30, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429, { "Retry-After": String(rl.retryAfter) });

    const body = await req.json().catch(() => ({}));
    const language = typeof body?.language === "string" ? body.language : undefined;
    const optionsMode = body?.mode === "options";
    const query = typeof body?.query === "string" ? body.query.replace(/\s+/g, " ").trim().slice(0, MAX_QUERY) : "";
    if (!query) return json({});
    if (scanForCrisisLanguage(query).flagged) return json({ crisis: true });

    const items: { key: string; kind: string; title: string; about: string }[] = Array.isArray(body?.items)
      ? body.items
          .filter((i: unknown) => i && typeof (i as { key?: unknown }).key === "string" && typeof (i as { title?: unknown }).title === "string")
          .slice(0, MAX_ITEMS)
          .map((i: { key: string; kind?: unknown; title: string; about?: unknown }) => ({
            key: i.key.slice(0, 60),
            kind: typeof i.kind === "string" ? i.kind.slice(0, 12) : "",
            title: i.title.slice(0, 80),
            about: typeof i.about === "string" ? i.about.slice(0, 140) : "",
          }))
      : [];
    if (!items.length) return json({});
    const keys = new Set(items.map((i) => i.key));

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({});

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const consent = await getAiConsent(admin, authData.user.id);
    if (!consentAllows(consent, "personalization")) return json({});

    const catalog = optionsMode
      ? items.map((i) => `${i.key} | ${i.title}`).join("\n")
      : items.map((i) => `${i.key} | ${i.kind} | ${i.title} | ${i.about}`).join("\n");
    const userContent = optionsMode
      ? `Options:\n${catalog}\n\nWhat they wrote: ${query}`
      : `Catalog:\n${catalog}\n\nWhat they typed: ${query}`;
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
            { role: "system", content: (optionsMode ? SYSTEM_OPTIONS : SYSTEM) + buildLanguageInstruction(language) },
            { role: "user", content: userContent },
          ],
          response_format: { type: "json_object" },
        }),
      });
    } catch (e) {
      console.warn("smart-search watchdog/error", e);
      return json({});
    } finally {
      clearTimeout(watchdog);
    }
    if (!res.ok) return json({});

    const data = await res.json();
    let parsed: unknown = null;
    try { parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "null"); } catch { parsed = null; }
    const raw = (parsed as { results?: unknown } | null)?.results;
    if (!Array.isArray(raw)) return json({});
    const results = raw
      .filter((r) => r && typeof r.key === "string" && keys.has(r.key))
      .slice(0, optionsMode ? 2 : 4)
      .map((r) => ({ key: r.key as string, why: typeof r.why === "string" ? r.why.slice(0, 120) : "" }));
    return json({ results });
  } catch (err) {
    console.error("smart-search error", err);
    return json({});
  }
});
