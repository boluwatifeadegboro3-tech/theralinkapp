// Suggested reply for a therapist: a short draft based on the client's latest
// messages, which the therapist edits before sending. Nothing is ever sent from
// here. Crisis words in the unanswered messages mean no draft, only a pointer
// to the therapist's own safety steps. Any failure returns {}.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { scanForCrisisLanguage } from "../_shared/risk-keywords.ts";
import { privateClientDetails } from "../_shared/client-private-details.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const WATCHDOG_MS = 12000;

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", ...extra } });

const SYSTEM = `You draft a short message reply for a therapist to send to their client between sessions. The therapist will read and edit it before sending.
Rules:
- Reply to what the client actually wrote in their latest messages. Acknowledge it in their words, warmly and briefly.
- 2 to 4 short sentences. Plain, human, professional. First person, as the therapist. No emoji. No sign-off or name at the end.
- Do not give clinical advice, diagnoses, new techniques or medication guidance between sessions. If they ask a clinical question, say you will look at it together in the next session (mention the day if one is given).
- If they apologised, reassure them they do not need to. If they only shared an update, thank them for it.
- Never promise to be available outside the therapist's messaging boundaries, and never mention AI.
Return JSON only: {"draft": string}`;

interface Row { sender_id: string; content: string; created_at: string }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: authData } = await verifyJwt(req.headers.get("Authorization"));
    if (!authData?.user) return json({ error: "Unauthorized" }, 401);
    const therapistId = authData.user.id;
    const rl = await checkRateLimit(`therapist-reply-draft:user:${therapistId}`, 20, 60);
    if (!rl.allowed) return json({ error: "Too many requests" }, 429, { "Retry-After": String(rl.retryAfter) });

    const body = await req.json().catch(() => ({}));
    const tcId = typeof body?.therapist_client_id === "string" ? body.therapist_client_id : "";
    const shorter = body?.style === "shorter";
    const previous = typeof body?.previous === "string" ? body.previous.slice(0, 600) : "";
    const language = typeof body?.language === "string" ? body.language : undefined;
    if (!tcId) return json({});

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    // Only the therapist in this active relationship may ask.
    const { data: rel } = await admin
      .from("therapist_clients")
      .select("id, client_user_id, settings")
      .eq("id", tcId)
      .eq("therapist_user_id", therapistId)
      .eq("status", "active")
      .maybeSingle();
    if (!rel) return json({ error: "Access denied" }, 403);

    const { data: rows } = await admin
      .from("therapist_client_messages")
      .select("sender_id, content, created_at")
      .eq("therapist_client_id", tcId)
      .order("created_at", { ascending: false })
      .limit(10);
    const recent = ((rows ?? []) as Row[]).reverse();
    const unanswered: Row[] = [];
    for (let i = recent.length - 1; i >= 0 && recent[i].sender_id !== therapistId; i -= 1) unanswered.unshift(recent[i]);
    if (!unanswered.length) return json({});
    if (unanswered.some((m) => scanForCrisisLanguage(m.content).flagged)) return json({ crisis: true });

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({});
    // The therapist's AI switch, and the client's choice about AI on what they share with their therapist.
    const [mine, theirs] = await Promise.all([getAiConsent(admin, therapistId), getAiConsent(admin, rel.client_user_id)]);
    if (!consentAllows(mine, "ai") || !consentAllows(theirs, "therapist_sharing")) return json({});

    const { data: next } = await admin
      .from("therapist_client_video_sessions")
      .select("scheduled_for")
      .eq("therapist_client_id", tcId)
      .gte("scheduled_for", new Date().toISOString())
      .order("scheduled_for", { ascending: true })
      .limit(1)
      .maybeSingle();
    const nextDay = next?.scheduled_for
      ? new Date(next.scheduled_for).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
      : null;
    const name = String((await privateClientDetails(admin, rel)).custom_label ?? "").slice(0, 40);

    const convo = recent
      .map((m) => `${m.sender_id === therapistId ? "Therapist" : "Client"}: ${m.content.replace(/\s+/g, " ").slice(0, 500)}`)
      .join("\n");
    const ask = [
      name ? `Client's name: ${name}` : "",
      nextDay ? `Next session: ${nextDay}` : "No next session booked yet.",
      `Conversation, oldest first:\n${convo}`,
      shorter && previous ? `Make this draft shorter (1 or 2 sentences), keeping its meaning:\n${previous}` : "",
    ].filter(Boolean).join("\n\n");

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
            { role: "user", content: ask },
          ],
          response_format: { type: "json_object" },
        }),
      });
    } catch (e) {
      console.warn("therapist-reply-draft watchdog/error", e);
      return json({});
    } finally {
      clearTimeout(watchdog);
    }
    if (!res.ok) return json({});
    const data = await res.json();
    let parsed: { draft?: unknown } | null = null;
    try { parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "null"); } catch { parsed = null; }
    const draft = typeof parsed?.draft === "string" ? parsed.draft.replace(/\s+/g, " ").trim().slice(0, 600) : "";
    return json(draft ? { draft } : {});
  } catch (err) {
    console.error("therapist-reply-draft error", err);
    return json({});
  }
});
