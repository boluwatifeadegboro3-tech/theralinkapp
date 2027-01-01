
import { verifyJwt } from "../_shared/auth.ts";// Extracts atomic memory facts (people, events, triggers, wins, worries,
import { requireAiConsent } from "../_shared/ai-consent.ts";
// coping, routines, identity, values, responsibilities, goals, decisions,
// actions, outcomes) from a single piece of user text and upserts them into
// user_memory_facts. Designed to be called fire-and-forget from the client
// after a journal entry, check-in reflection, or Thera turn.
//
// Transparency rules baked in:
// - Never invent facts. Only extract what the text actually says.
// - Mark certainty honestly: 'observed' (explicit), 'likely' (strong implication),
//   'hypothesis' (a guess we should not treat as fact).
// - Importance 1–10: mundane = low, life events = high.
// - Scope 'stable' for identity/values/long-term traits; 'active' for current
//   events (exams, breakup, illness) which get a 90-day expires_at.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MODEL = "google/gemini-3.1-flash-lite";
const MAX_TEXT = 8000;

interface FactInput {
  kind: string;
  scope?: "stable" | "active";
  subject: string;
  detail?: string;
  meta?: Record<string, unknown>;
  certainty?: "observed" | "likely" | "hypothesis";
  importance?: number;
  // Exact subject text of an already-remembered fact (from the list handed
  // to the model below) that this new fact describes the continuation,
  // resolution or progression of — e.g. a worry "telling Dad about grades"
  // followed later by a win "told Dad about grades". Anchored to a closed
  // list we provide so the model can't link to something that doesn't
  // exist; null/omitted when this isn't the same ongoing situation.
  continues_subject?: string | null;
}

interface ExistingFact { id: string; kind: string; subject: string; detail: string | null; situation_id: string | null }

const ALLOWED_KINDS = new Set([
  "person", "event", "trigger", "win", "worry",
  "routine", "preference", "coping", "identity", "value",
  "responsibility", "goal", "decision", "action", "outcome",
]);

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supaAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await verifyJwt(req.headers.get('Authorization'));
    if (userErr || !user) return json({ error: "Invalid token" }, 401);

    const emfIp = ipPrefixFromRequest(req);
    const emfRlUser = await checkRateLimit(`extract-memory-facts:user:${user.id}`, 20, 60);
    const emfRlIp = await checkRateLimit(`extract-memory-facts:ip:${emfIp}`, 60, 60);
    if (!emfRlUser.allowed || !emfRlIp.allowed) {
      return json({ error: "Too many requests." }, 429);
    }

    const body = await req.json().catch(() => ({}));
    const text: string = String(body.text ?? "").slice(0, MAX_TEXT).trim();
    const sourceType: string | null = body.source_type ?? null;
    const sourceId: string | null = body.source_id ?? null;
    if (!text || text.length < 12) return json({ skipped: "text too short" });

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI not configured" }, 500);

    const supa = createClient(supabaseUrl, supabaseServiceKey);
    const memoryDenied = await requireAiConsent(supa, user.id, "memory", corsHeaders);
    if (memoryDenied) return memoryDenied;

    const nowIso = new Date().toISOString();
    // A closed list of what's already remembered, handed to the model so it
    // can name a continuation/resolution by exact subject text instead of
    // guessing freely — that's what lets the upsert loop below resolve
    // "continues_subject" into a real related_fact_id with no risk of
    // linking to something that was never actually extracted.
    const { data: existingFactsData } = await supa
      .from("user_memory_facts")
      .select("id, kind, subject, detail, situation_id")
      .eq("user_id", user.id).eq("user_forgotten", false)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
      .order("importance", { ascending: false })
      .order("last_seen_at", { ascending: false })
      .limit(20);
    const existingFacts: ExistingFact[] = existingFactsData ?? [];
    const existingBlock = existingFacts.length
      ? `\n\nThings already remembered about this person (subject — kind: detail):\n${existingFacts.map((f) => `- ${f.subject} — ${f.kind}: ${f.detail ?? ""}`).join("\n")}`
      : "";

    const system = `You extract structured memory facts from a user's own writing for a mental health journaling app. The facts will be remembered by an AI companion called Thera and shown back to the user.

Rules:
- Only extract what the text genuinely says or strongly implies. Do not invent.
- Write subject, detail and every other text in the language the person wrote in, in plain words; kind, scope, certainty and the meta keys and sentiment stay in English. No clinical labels (no "anxiety disorder", "depression").
- One fact = one atomic thing. Don't bundle.
- kind must be one of: person, event, trigger, win, worry, routine, preference, coping, identity, value, responsibility, goal, decision, action, outcome.
- responsibility: an ongoing obligation or deadline (a university assignment, a work deadline, rent, childcare) — not a one-off event.
- goal: something they're working towards (getting a job, improving a relationship, becoming more confident).
- decision: a choice they're making or have made (moving out, ending a relationship, changing jobs) — distinct from the worry/concern around it.
- action: a concrete thing they did (sending a message, attending a meeting, setting a boundary) — not whether it helped (that's coping) or how it turned out (that's outcome).
- outcome: what actually happened as a result (getting a reply, submitting the assignment, resolving a disagreement) — a neutral fact, not necessarily positive (that's win).
- scope: "stable" for long-term identity/values/traits/recurring patterns, including most goals; "active" for current life events, decisions, actions and outcomes that resolve over weeks (exam next week, breakup, job interview, illness, a decision being made).
- certainty: "observed" if the user explicitly said it; "likely" if strongly implied; "hypothesis" if it's your guess.
- importance 1–10: mundane daily stuff = 1–3, recurring patterns = 4–6, significant events/relationships = 7–9, life-altering = 10.
- For kind=person, put { "relationship": "...", "sentiment": "supportive|tense|mixed|unclear" } in meta when known.
- Subject is short (2–5 words). Detail is one short sentence in the user's voice.
- If a fact you're extracting clearly describes how one of the "already remembered" things below changed, resolved, or progressed — the SAME ongoing situation continuing, not just a related topic — set "continues_subject" to that thing's exact subject text as listed below. A new, separate worry about the same person is NOT a continuation. Otherwise omit it or set it to null.
- Return at most 6 facts. Empty array if nothing extractable.${existingBlock}

Return ONLY JSON: { "facts": [ { "kind": "...", "scope": "...", "subject": "...", "detail": "...", "meta": {}, "certainty": "...", "importance": 0, "continues_subject": null } ] }`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: text },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      console.error("AI gateway error", aiRes.status, errText);
      // Background helper: an unavailable AI service just means nothing is
      // extracted this time, never an error on the person's screen.
      return json({ upserted: 0, skipped: "ai_unavailable" });
    }

    const aiJson = await aiRes.json();
    const raw = aiJson?.choices?.[0]?.message?.content ?? "{}";
    let parsed: { facts?: FactInput[] } = {};
    try { parsed = JSON.parse(raw); } catch { parsed = {}; }
    const facts = Array.isArray(parsed.facts) ? parsed.facts : [];

    let upserted = 0;

    for (const f of facts.slice(0, 6)) {
      if (!f || typeof f !== "object") continue;
      const kind = String(f.kind ?? "").toLowerCase();
      const subject = String(f.subject ?? "").trim().slice(0, 120);
      if (!ALLOWED_KINDS.has(kind) || !subject) continue;

      const scope = f.scope === "stable" ? "stable" : "active";
      const certainty = ["observed", "likely", "hypothesis"].includes(f.certainty ?? "")
        ? f.certainty! : "observed";
      const importance = clamp(Number(f.importance ?? 5), 1, 10);
      const detail = (f.detail ?? "").toString().slice(0, 500) || null;
      const meta = f.meta && typeof f.meta === "object" ? f.meta : {};
      // active facts expire in 90 days; stable facts in 365 (refreshed on re-mention)
      const expires = new Date(Date.now() + (scope === "stable" ? 365 : 90) * 86400000).toISOString();

      // Manual upsert on (user_id, kind, lower(subject)): increment mention count + bump last_seen.
      const { data: existing } = await supa
        .from("user_memory_facts")
        .select("id, mention_count, importance, user_forgotten, detail, meta, certainty, source_type, source_id")
        .eq("user_id", user.id)
        .eq("kind", kind)
        .ilike("subject", subject)
        .maybeSingle();

      if (existing?.id) {
        if (existing.user_forgotten) continue; // respect user's forget choice
        // Snapshot the pre-update state before it's overwritten below. A
        // re-mention otherwise destroys the earlier status ("scared to tell
        // Dad") the moment the user reports what happened next ("told
        // Dad"), leaving nothing to compare against for a genuine
        // before/after. source_type/source_id are carried from the
        // existing row (whatever last produced its current detail), not
        // this call's — they describe what's being archived, not what's
        // replacing it.
        if (existing.detail && existing.detail !== detail) {
          await supa.from("user_memory_fact_history").insert({
            fact_id: existing.id,
            user_id: user.id,
            detail: existing.detail,
            meta: existing.meta ?? {},
            certainty: existing.certainty,
            source_type: existing.source_type,
            source_id: existing.source_id,
          });
        }
        await supa.from("user_memory_facts").update({
          mention_count: (existing.mention_count ?? 1) + 1,
          last_seen_at: nowIso,
          importance: Math.max(existing.importance ?? 5, importance),
          detail,
          meta,
          certainty,
          source_type: sourceType,
          source_id: sourceId,
          expires_at: expires,
        }).eq("id", existing.id);
      } else {
        // Resolve the model's continues_subject against the closed list we
        // handed it (no extra query, already in memory) — only a genuinely
        // new fact gets linked; a same-row update already gets its
        // before/after via user_memory_fact_history above.
        const continuesSubject = typeof f.continues_subject === "string" ? f.continues_subject.trim() : "";
        const relatedFact = continuesSubject
          ? existingFacts.find((ef) => ef.subject.toLowerCase() === continuesSubject.toLowerCase())
          : undefined;
        // A chain's thread id is the root fact's own id — reuse the fact
        // being continued if it's already partway through a chain, or start
        // a new chain rooted at it otherwise, so a later addition to THIS
        // new fact also lands in the right thread.
        const situationId = relatedFact ? (relatedFact.situation_id ?? relatedFact.id) : null;
        await supa.from("user_memory_facts").insert({
          user_id: user.id,
          kind, scope, subject, detail, meta,
          certainty, importance,
          source_type: sourceType, source_id: sourceId,
          expires_at: expires,
          related_fact_id: relatedFact?.id ?? null,
          situation_id: situationId,
        });
      }
      upserted++;
    }

    return json({ ok: true, upserted, total: facts.length });
  } catch (e) {
    console.error("extract-memory-facts error", e);
    return json({ error: "internal" }, 500);
  }
});

function clamp(n: number, lo: number, hi: number) {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}
function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
