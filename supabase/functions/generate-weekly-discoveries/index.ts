// Generates 1–3 "Thera discoveries" for the past 7 days based on the user's
// memory facts, intelligence profile, recent check-ins and journals. Stored
// in thera_discoveries and surfaced on the Growth page and weekly recap.
//
// Transparency rules:
// - Never invent. Each discovery cites evidence (counts, dates, tags).
// - Plain English, second person, non-clinical.
// - Mark certainty: observed | likely | hypothesis.
// - Skip silently if there isn't enough signal (≥5 check-ins OR ≥3 facts in window).

import { THERA_CORE } from "../_shared/thera-persona.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MODEL = "google/gemini-3.1-flash-lite";

interface Discovery {
  kind: string;
  body: string;
  certainty?: "observed" | "likely" | "hypothesis";
  confidence?: number;
  evidence?: Record<string, unknown>;
}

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
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const { data: claims, error: userErr } = await supaAuth.auth.getClaims(token);
    if (userErr || !claims?.claims?.sub) return json({ error: "Invalid token" }, 401);
    const user = { id: claims.claims.sub as string };

    const gwdIp = ipPrefixFromRequest(req);
    const gwdRlUser = await checkRateLimit(`generate-weekly-discoveries:user:${user.id}`, 10, 60);
    const gwdRlIp = await checkRateLimit(`generate-weekly-discoveries:ip:${gwdIp}`, 40, 60);
    if (!gwdRlUser.allowed || !gwdRlIp.allowed) {
      return json({ error: "Too many requests." }, 429);
    }

    const supa = createClient(supabaseUrl, supabaseServiceKey);

    const reqBody = await req.json().catch(() => ({}));
    const language = typeof reqBody?.language === "string" ? reqBody.language : undefined;

    const weekAgo = new Date(Date.now() - 7 * 86400_000).toISOString();
    const monday = startOfWeek(new Date()).toISOString().slice(0, 10);

    // Skip if we already generated for this week.
    const { data: existing } = await supa
      .from("thera_discoveries")
      .select("id")
      .eq("user_id", user.id)
      .eq("week_of", monday)
      .limit(1);
    if (existing && existing.length > 0) {
      return json({ skipped: "already generated this week" });
    }

    const [factsRes, profileRes, checkinsRes, spiralsRes] = await Promise.all([
      supa.from("user_memory_facts")
        .select("kind, subject, detail, importance, mention_count, last_seen_at")
        .eq("user_id", user.id)
        .eq("user_forgotten", false)
        .gte("last_seen_at", weekAgo)
        .order("importance", { ascending: false })
        .limit(40),
      supa.from("user_intelligence_profile")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supa.from("check_ins")
        .select("mood_int, stress_int, feeling_tags, created_at")
        .eq("user_id", user.id)
        .gte("created_at", weekAgo)
        .order("created_at", { ascending: true }),
      supa.from("spiral_sessions")
        .select("state_stabilised, created_at")
        .eq("user_id", user.id)
        .gte("created_at", weekAgo),
    ]);

    const facts = factsRes.data ?? [];
    const profile = profileRes.data;
    const checkins = checkinsRes.data ?? [];
    const spirals = spiralsRes.data ?? [];

    if (checkins.length < 5 && facts.length < 3) {
      return json({ skipped: "insufficient signal" });
    }

    // Build compact context. A Moment reflection (check_ins.entry_type ===
    // 'moment') routinely has no mood/stress recorded -- average over
    // entries that have one, not over every entry with a missing value
    // coerced to 0, which would otherwise skew these numbers (and the AI
    // "discoveries" generated from them) down every time one is mixed in.
    const moodValues = checkins.map((c) => c.mood_int).filter((v): v is number => typeof v === 'number');
    const stressValues = checkins.map((c) => c.stress_int).filter((v): v is number => typeof v === 'number');
    const moodAvg = moodValues.length
      ? Math.round((moodValues.reduce((s, v) => s + v, 0) / moodValues.length) * 10) / 10
      : null;
    const stressAvg = stressValues.length
      ? Math.round((stressValues.reduce((s, v) => s + v, 0) / stressValues.length) * 10) / 10
      : null;
    const tagCounts: Record<string, number> = {};
    for (const c of checkins) for (const t of (c.feeling_tags ?? [])) {
      const k = String(t).toLowerCase();
      tagCounts[k] = (tagCounts[k] ?? 0) + 1;
    }
    const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const calmedSpirals = spirals.filter((s) => s.state_stabilised).length;

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "AI not configured" }, 500);

    // The client only cares that the call resolved, not the response shape -
    // decline through the same "skipped" response already used when there
    // isn't enough signal to generate from.
    const consent = await getAiConsent(supa, user.id);
    if (!consentAllows(consent, "personalization")) {
      return json({ skipped: "ai_consent_disabled" });
    }

    const system = `${THERA_CORE}

Right now you are noticing gentle patterns from their week.
Write 1–3 short weekly "discoveries" about this user based ONLY on the data below.

Rules:
- Plain English, second person ("you"). No clinical labels. No hype.
- Each discovery is ONE sentence, 12–28 words.
- Cite something concrete (a person, trigger, win, or pattern you can see in the data).
- Mark certainty honestly: "observed" if directly in data, "likely" if strongly implied, "hypothesis" if a guess.
- kind: one of "pattern", "win", "trigger", "growth", "relationship".
- confidence 0.3–0.95.
- If the data is thin or ambiguous, return fewer (even zero) discoveries. Never invent.

Return ONLY JSON: { "discoveries": [ { "kind": "...", "body": "...", "certainty": "...", "confidence": 0.0 } ] }` +
      buildLanguageInstruction(language);

    const ctx = {
      week_of: monday,
      check_ins: checkins.length,
      mood_avg: moodAvg,
      stress_avg: stressAvg,
      top_tags: topTags,
      spirals_calmed: calmedSpirals,
      profile: profile ? {
        mood_trend_14d: profile.mood_trend_14d,
        stress_trend_14d: profile.stress_trend_14d,
        sleep_trend_14d: profile.sleep_trend_14d,
        anxiety_triggers: profile.anxiety_triggers,
        frequent_people: profile.frequent_people,
        top_worries: profile.top_worries,
        recent_wins: profile.recent_wins,
        preferred_coping: profile.preferred_coping,
        struggle_windows: profile.struggle_windows,
      } : null,
      memory_facts: facts.map((f) => ({
        kind: f.kind, subject: f.subject, detail: f.detail,
        importance: f.importance, mentions: f.mention_count,
      })),
    };

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: JSON.stringify(ctx) },
        ],
        response_format: { type: "json_object" },
        temperature: 0.4,
      }),
    });

    if (!aiRes.ok) {
      console.error("AI gateway error", aiRes.status, await aiRes.text());
      return json({ error: "generate failed" }, 502);
    }

    const aiJson = await aiRes.json();
    const raw = aiJson?.choices?.[0]?.message?.content ?? "{}";
    let parsed: { discoveries?: Discovery[] } = {};
    try { parsed = JSON.parse(raw); } catch { /* ignore */ }
    const discoveries = Array.isArray(parsed.discoveries) ? parsed.discoveries.slice(0, 3) : [];

    const ALLOWED_KIND = new Set(["pattern", "win", "trigger", "growth", "relationship"]);
    const ALLOWED_CERT = new Set(["observed", "likely", "hypothesis"]);
    let inserted = 0;

    for (const d of discoveries) {
      const kind = ALLOWED_KIND.has(d.kind) ? d.kind : "pattern";
      const body = String(d.body ?? "").trim().slice(0, 400);
      if (!body) continue;
      const certainty = ALLOWED_CERT.has(d.certainty ?? "") ? d.certainty! : "likely";
      const confidence = Math.max(0.3, Math.min(0.95, Number(d.confidence ?? 0.6)));
      const evidence = {
        check_ins: checkins.length,
        mood_avg: moodAvg,
        stress_avg: stressAvg,
        top_tags: topTags,
        spirals_calmed: calmedSpirals,
      };
      const { error } = await supa.from("thera_discoveries").insert({
        user_id: user.id,
        kind, body, certainty, confidence,
        evidence, week_of: monday,
      });
      if (!error) inserted++;
    }

    return json({ ok: true, inserted });
  } catch (e) {
    console.error("generate-weekly-discoveries error", e);
    return json({ error: "internal" }, 500);
  }
});

function startOfWeek(d: Date): Date {
  const out = new Date(d);
  const day = out.getDay(); // 0 Sun … 6 Sat
  const diff = (day === 0 ? -6 : 1 - day); // back to Monday
  out.setDate(out.getDate() + diff);
  out.setHours(0, 0, 0, 0);
  return out;
}

function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
