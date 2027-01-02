// One day, told back to the person who lived it, from what they wrote that
// day, and the one earlier time the same thing came up. Only for people who
// let AI personalise; words that may mean danger are never retold.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { buildLanguageInstruction, knownLanguage } from "../_shared/language-names.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { keywordRisk } from "../_shared/risk-keywords.ts";
import { dayLines, earlierEntries, readStory, STORY_PROMPT } from "./story.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const HOUR = 3600_000;
const COLUMNS = "created_at, entry_type, moment_type, title, feeling_tags, opening_answer, one_sentence, free_text, reflection_text, trigger_text, prompt_response, helped_response, additional_notes, mode";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const { data: auth, error: authError } = await verifyJwt(authHeader);
    if (authError || !auth.user) return json({ error: "Unauthorized" }, 401);
    const userId = auth.user.id;

    const body = await req.json().catch(() => ({}));
    const from = new Date(String(body?.from));
    const to = new Date(String(body?.to));
    const length = to.getTime() - from.getTime();
    // A day is 23 to 25 hours long where clocks change.
    if (!(length > 20 * HOUR && length < 27 * HOUR)) return json({ error: "A day is required" }, 400);
    const timezone = typeof body?.timezone === "string" ? body.timezone.slice(0, 60) : "UTC";
    const language = knownLanguage(body?.language) ?? "en";

    // The caller's own sign-in, so the database only ever answers with their own rows.
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
      global: { headers: { Authorization: authHeader } },
    });
    if (!consentAllows(await getAiConsent(db, userId), "personalization")) return json({ story: null, reason: "consent" });

    const before = new Date(from.getTime() - 120 * 24 * HOUR).toISOString();
    const [entries, actions, earlier] = await Promise.all([
      db.from("check_ins").select(COLUMNS).eq("user_id", userId).gte("created_at", from.toISOString()).lt("created_at", to.toISOString()).order("created_at", { ascending: true }).limit(30),
      db.from("action_completions").select("action_title, found_helpful, response_text, completed_at").eq("user_id", userId).gte("completed_at", from.toISOString()).lt("completed_at", to.toISOString()).order("completed_at", { ascending: true }).limit(20),
      db.from("check_ins").select(COLUMNS).eq("user_id", userId).gte("created_at", before).lt("created_at", from.toISOString()).order("created_at", { ascending: false }).limit(80),
    ]);
    if (entries.error || actions.error) return json({ story: null, reason: "error" });

    const lines = dayLines(entries.data ?? [], actions.data ?? [], timezone);
    const day = lines.join("\n").slice(0, 9000);
    if (day.length < 60) return json({ story: null, reason: "not_enough" });
    if (keywordRisk(day)) return json({ story: null, reason: "support" });
    const earlierOnes = earlierEntries(earlier.data ?? []).filter((e) => !keywordRisk(e.words));

    const limit = await checkRateLimit(`day-story:user:${userId}`, 30, 3600);
    if (!limit.allowed) return json({ story: null, reason: "rate_limited" });
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ story: null, reason: "error" });

    const ask = async (model: string) => {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
        body: JSON.stringify({
          model,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: STORY_PROMPT + buildLanguageInstruction(language, "That means story and line. Keep quote exactly as it was written, and keep the JSON keys in English.") },
            { role: "user", content: `The day:\n${day}\n\nEarlier entries:\n${earlierOnes.map((e, i) => `${i + 1}. (${e.at.slice(0, 10)}) "${e.words}"`).join("\n") || "none"}` },
          ],
          max_completion_tokens: 4000,
        }),
      });
      if (!res.ok) { console.error("[day-story] gateway", model, res.status); return ""; }
      const reply = await res.json();
      return String(reply?.choices?.[0]?.message?.content ?? "");
    };
    const told = readStory(await ask("google/gemini-2.5-flash"), earlierOnes) ?? readStory(await ask("openai/gpt-5-mini"), earlierOnes);
    if (!told || keywordRisk(told.story)) return json({ story: null, reason: "error" });
    return json(told);
  } catch (e) {
    console.error("[day-story] unhandled", e instanceof Error ? e.message : e);
    return json({ story: null, reason: "error" });
  }
});
