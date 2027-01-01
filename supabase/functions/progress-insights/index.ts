// Progress insights built from what the person actually wrote: check-ins,
// moments, reflections, their own messages to Thera and how actions felt
// afterward. Every item must be backed by at least two dated mentions;
// nothing is invented.
import { buildLanguageInstruction, knownLanguage } from "../_shared/language-names.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { verifyJwt } from "../_shared/auth.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { recentMomentWriting } from "../_shared/moment-writing.ts";
import { activityName } from "../_shared/activity-name.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const item = {
  type: "object",
  additionalProperties: false,
  required: ["label", "sentence", "quote", "noticed", "mentions", "dates", "kind"],
  properties: {
    label: { type: "string" },
    sentence: { type: "string" },
    quote: { type: "string" },
    noticed: { type: "string" },
    mentions: { type: "integer" },
    dates: { type: "array", items: { type: "string" } },
    kind: { type: "string", enum: ["life", "theralink"] },
  },
};
const month = {
  type: "object",
  additionalProperties: false,
  required: ["story", "themes", "steadierDays", "harderDays", "helpedMost", "toCarryForward"],
  properties: {
    story: { type: "string" },
    themes: { type: "array", items: { type: "string" } },
    steadierDays: { type: "string" },
    harderDays: { type: "string" },
    helpedMost: { type: "array", items: { type: "string" } },
    toCarryForward: { type: "string" },
  },
};
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["patterns", "goingWell", "changing", "helps", "month"],
  properties: {
    patterns: { type: "array", items: item },
    goingWell: { type: "array", items: item },
    changing: { type: "array", items: item },
    helps: { type: "array", items: item },
    month,
  },
};
const PROMPT_VERSION = "v11";

const clip = (s: unknown, n = 300) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, n) : "");

async function hash(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Unauthorized" }, 401);
  const { data: userData, error: userError } = await verifyJwt(authHeader);
  if (userError || !userData.user) return json({ error: "Unauthorized" }, 401);
  const userId = userData.user.id;

  // A transient failure anywhere below (a dropped connection to a query, the
  // AI gateway, etc.) must never crash the isolate with no response at all —
  // every other failure path here already degrades to a clean JSON reply;
  // this catches the rest and does the same, instead of leaving the caller
  // with nothing (seen in production as a blank Progress page).
  try {
    const body = await req.json().catch(() => ({}));
    return await handle(authHeader, userId, knownLanguage(body?.language) ?? "en");
  } catch (e) {
    console.error("[progress-insights] unhandled", e);
    return json({ insights: null, reason: "error" });
  }
});

async function handle(authHeader: string, userId: string, language: string): Promise<Response> {
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
    global: { headers: { Authorization: authHeader } },
  });

  const consent = await getAiConsent(db, userId);
  if (!consentAllows(consent, "personalization")) return json({ insights: null, reason: "consent" });

  const since = new Date(Date.now() - 60 * 86400000).toISOString();
  const [checkIns, reflections, actions, moments, facts, factHistory, chatMessages] = await Promise.all([
    db.from("check_ins").select("id, created_at, mood_int, reflection_text, free_text, prompt_response, helped_response, one_sentence, reflection, opening_answer, carrying_tag, feeling_tags, additional_notes")
      .eq("user_id", userId).gte("created_at", since).order("created_at", { ascending: false }).limit(80),
    db.from("reflections").select("id, created_at, a1, a2").eq("user_id", userId).gte("created_at", since).order("created_at", { ascending: false }).limit(30),
    db.from("action_completions").select("id, completed_at, action_title, action_source, focus_area, response_text, found_helpful")
      .eq("user_id", userId).gte("completed_at", since).order("completed_at", { ascending: false }).limit(40),
    recentMomentWriting(db, userId, 60, 30),
    db.from("user_memory_facts").select("id, kind, subject, detail, last_seen_at, first_seen_at, situation_id")
      .eq("user_id", userId).eq("user_forgotten", false).gte("last_seen_at", since).order("last_seen_at", { ascending: false }).limit(40),
    db.from("user_memory_fact_history").select("fact_id, detail, recorded_at")
      .eq("user_id", userId).gte("recorded_at", since).order("recorded_at", { ascending: true }).limit(120),
    // chat_messages has no user_id column of its own -- ownership is via
    // conversation_id -> chat_conversations.user_id. The embedded-resource
    // filter (same pattern as send-unread-message-emails's
    // therapist_clients!inner join) scopes this explicitly in code rather
    // than leaning on RLS alone, matching every other source here. Only the
    // person's own messages are selected, never Thera's replies -- the same
    // "surface only what they themselves wrote" rule recentMomentWriting
    // already applies to moment/tool entries.
    db.from("chat_messages").select("id, content, created_at, chat_conversations!inner(user_id)")
      .eq("chat_conversations.user_id", userId).eq("role", "user").gte("created_at", since)
      .order("created_at", { ascending: false }).limit(80),
  ]);

  // A fact's detail is overwritten on every re-mention, so the row alone
  // only ever shows where a situation ended up. Group its earlier snapshots
  // by fact so "changing" can cite an honest before -> after instead of
  // inferring a trend from a single current sentence.
  const historyByFact = new Map<string, { detail: string; recorded_at: string }[]>();
  for (const h of factHistory.data ?? []) {
    if (!h.detail) continue;
    const arr = historyByFact.get(h.fact_id) ?? [];
    arr.push({ detail: h.detail, recorded_at: h.recorded_at });
    historyByFact.set(h.fact_id, arr);
  }

  // A fact's own history only ever covers the SAME row being overwritten —
  // it can't show a worry resolving into a differently-kinded, differently-
  // worded win, let alone a situation with three or more stages. situation_id
  // (set by extract-memory-facts, shared by every fact in a chain) groups a
  // whole thread under its root fact's id, so it can be fetched with one
  // query instead of walking related_fact_id pointers hop by hop.
  const situationIds = [...new Set((facts.data ?? []).map((f) => f.situation_id).filter((id): id is string => Boolean(id)))];
  const situationFacts = situationIds.length
    ? await db.from("user_memory_facts")
        .select("id, kind, detail, last_seen_at, situation_id")
        .eq("user_id", userId).eq("user_forgotten", false)
        // Matches every descendant (situation_id in the set) plus the
        // thread's root itself (its id IS the situation_id, but the root
        // never sets situation_id on its own row).
        .or(`situation_id.in.(${situationIds.join(",")}),id.in.(${situationIds.join(",")})`)
    : { data: [] as { id: string; kind: string; detail: string | null; last_seen_at: string; situation_id: string | null }[] };
  const situationGroups = new Map<string, { id: string; kind: string; detail: string; last_seen_at: string }[]>();
  for (const s of situationFacts.data ?? []) {
    if (!s.detail) continue;
    const groupId = s.situation_id ?? s.id;
    const arr = situationGroups.get(groupId) ?? [];
    arr.push({ id: s.id, kind: s.kind, detail: s.detail, last_seen_at: s.last_seen_at });
    situationGroups.set(groupId, arr);
  }
  for (const arr of situationGroups.values()) arr.sort((a, b) => a.last_seen_at.localeCompare(b.last_seen_at));

  // The AI only ever reports back the dates it thinks it saw. Tracking which
  // real row each evidence line came from, per date, lets us later drop any
  // date the model claims that no actual row backs — the same evidence rule
  // already enforced for mention counts, now enforced for provenance too.
  type SourceRef = { type: string; id: string };
  const sourcesByDate = new Map<string, SourceRef[]>();
  const addSource = (date: string, ref: SourceRef) => {
    const d = date.slice(0, 10);
    const arr = sourcesByDate.get(d) ?? [];
    if (!arr.some((r) => r.type === ref.type && r.id === ref.id)) arr.push(ref);
    sourcesByDate.set(d, arr);
  };

  const lines: string[] = [];
  for (const c of checkIns.data ?? []) {
    const words = [c.opening_answer, c.reflection_text, c.free_text, c.prompt_response, c.one_sentence, c.reflection].map((x) => clip(x)).filter(Boolean).join(" | ");
    const helped = clip(c.helped_response);
    // deno-lint-ignore no-explicit-any
    const concerns = ((c.additional_notes as any)?.concerns ?? []).map((x: any) => clip(x?.evidence || x?.label, 120)).filter(Boolean).join("; ");
    if (!words && !helped && !concerns) continue;
    const day = new Date(String(c.created_at));
    lines.push(`- ${String(c.created_at).slice(0, 10)} (${day.toLocaleDateString("en-GB", { weekday: "short" })} ${String(c.created_at).slice(11, 13)}h) check-in (mood ${c.mood_int ?? "?"}/10${c.carrying_tag ? `, carrying: ${c.carrying_tag}` : ""}): "${words}"${concerns ? ` | on their mind: ${concerns}` : ""}${helped ? ` | what helped: "${helped}"` : ""}`);
    addSource(c.created_at, { type: "check_in", id: c.id });
  }
  for (const r of reflections.data ?? []) {
    const w = [clip(r.a1), clip(r.a2)].filter(Boolean).join(" | ");
    if (!w) continue;
    lines.push(`- ${String(r.created_at).slice(0, 10)} reflection: "${w}"`);
    addSource(r.created_at, { type: "reflection", id: r.id });
  }
  for (const a of actions.data ?? []) {
    lines.push(`- ${String(a.completed_at).slice(0, 10)} Theralink activity: ${activityName(a.action_title, a.action_source)}${a.found_helpful === true ? " (marked helpful)" : a.found_helpful === false ? " (not helpful)" : ""}${a.response_text ? `: "${clip(a.response_text)}"` : ""}`);
    addSource(a.completed_at, { type: "action", id: a.id });
  }
  for (const m of moments) {
    lines.push(`- ${m.at.slice(0, 10)} ${m.source}: "${m.text}"`);
    addSource(m.at, { type: "moment", id: m.id });
  }
  for (const cm of chatMessages.data ?? []) {
    const w = clip(cm.content, 280);
    // Skip one- or two-word replies ("yes", "ok thanks") -- same bar
    // recentMomentWriting uses for free text -- so filler doesn't crowd out
    // substantive evidence or get counted toward the two-mentions rule.
    if (!w || w.trim().split(/\s+/).filter(Boolean).length < 4) continue;
    lines.push(`- ${String(cm.created_at).slice(0, 10)} said to Thera: "${w}"`);
    addSource(cm.created_at, { type: "chat_message", id: cm.id });
  }
  for (const f of facts.data ?? []) {
    if (!f.detail) continue;
    const first = String(f.first_seen_at ?? "").slice(0, 10);
    const last = String(f.last_seen_at).slice(0, 10);
    const history = historyByFact.get(f.id) ?? [];
    const trail = history.map((h) => `${String(h.recorded_at).slice(0, 10)}: "${clip(h.detail, 160)}"`);
    const trailStr = trail.length ? ` | how this changed over time: ${trail.join(" -> ")} -> ${last} (now): "${clip(f.detail, 160)}"` : "";
    // A fact with its own situation_id is a non-root member of a chain —
    // show every earlier stage of that situation (root included), not just
    // the one it directly continues, so a 3+-stage situation reads as a
    // real arc instead of only its last hop.
    const situationStages = f.situation_id ? (situationGroups.get(f.situation_id) ?? []).filter((s) => s.id !== f.id) : [];
    const linkStr = situationStages.length
      ? ` | this situation so far: ${situationStages.map((s) => `${String(s.last_seen_at).slice(0, 10)} (${s.kind}): "${clip(s.detail, 160)}"`).join(" -> ")} -> ${last} (now, ${f.kind}): "${clip(f.detail, 160)}"`
      : "";
    lines.push(`- ${last} said to Thera/journal (${f.kind}): "${clip(f.detail, 200)}"${first && first !== last ? ` [also on ${first}]` : ""}${trailStr}${linkStr}`);
    addSource(f.last_seen_at, { type: "memory_fact", id: f.id });
    if (first && first !== last) addSource(f.first_seen_at, { type: "memory_fact", id: f.id });
    for (const h of history) addSource(h.recorded_at, { type: "memory_fact", id: f.id });
    for (const s of situationStages) addSource(s.last_seen_at, { type: "memory_fact", id: s.id });
  }

  if (lines.length < 3) return json({ insights: null, reason: "not_enough" });

  const evidence = lines.join("\n").slice(0, 16000);
  const sourceHash = await hash(PROMPT_VERSION + (language === "en" ? "" : language) + evidence);
  const today = new Date().toISOString().slice(0, 10);
  const { data: cached } = await db.from("progress_insight_cache").select("payload, source_hash").eq("user_id", userId).eq("day", today).maybeSingle();
  if (cached && cached.source_hash === sourceHash) return json({ insights: cached.payload, cached: true });

  const rl = await checkRateLimit(`progress-insights:user:${userId}`, 6, 3600);
  if (!rl.allowed) return json({ insights: cached?.payload ?? null, reason: "rate_limited" });

  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return json({ error: "AI is not configured" }, 500);

  const instructions = `You read a person's own notes from a mental-health companion app (last 60 days, today is ${today}) and return evidence-only observations in plain, warm British English addressed to them as "you".
Rules:
- Use ONLY what is in the notes. Name the real people, places, situations, times and activities they mentioned, using their words (e.g. "Late nights before exams", "Calls with your sister", "Walking to work"). Never invent causes, scores, diagnoses or streaks. Never say something "causes" something; say it "came up together" or "showed up on".
- NEVER use abstract category labels such as "Current Emotional State", "Current Mood", "Emotional Support", "Physical Exhaustion", "Energy Levels", "Gratitude", "Stress". If the only evidence is a bare feeling with no real-life context, leave it out.
- Every item needs at least 2 separate dated mentions in the notes. Put the ISO dates (YYYY-MM-DD) in "dates". Drop anything with fewer.
- patterns — answers "What keeps happening?": recurring PEOPLE, SITUATIONS, EVENTS, CONCERNS and BEHAVIOURS they wrote about (e.g. "Arguments with your manager", "Sunday night worry about work", "Skipping lunch on busy days"), plus links they may not have noticed (things on the same days, a time of day or day of week, what came before harder days). Never name a Theralink tool, exercise or feature as a pattern. Max 5.
- goingWell — answers "What has gone well in my actual life?": COMPLETED TASKS, DIFFICULT CONVERSATIONS they had, ACHIEVEMENTS and POSITIVE DEVELOPMENTS they described (e.g. "Finished the job application", "Talked to Mum about money"). Not moods, not app usage. Max 5.
- changing — answers "What is different now compared with before?": changes in real SITUATIONS, RELATIONSHIPS, CONCERNS, DECISIONS and RESPONSES, comparing earlier mentions with recent ones in their words. A line with "how this changed over time" or "this situation so far" gives you their own earlier and current words for the same situation, possibly across several different mentions spanning weeks — prefer these for a genuine arc ("scared to tell Dad" -> "tried to bring it up but chickened out" -> "finally told Dad"), never invent a stage neither of those lines shows. Max 4.
- helps — answers "What have I found helpful?": actual ACTIONS, CONVERSATIONS, DECISIONS and EXPERIENCES they reported as helpful (kind "life": "Calling your sister", "Deciding to say no to overtime"), mixed with Theralink tools they marked helpful or described as helping (kind "theralink"). Prefer real-life items. Max 6.
- label: ONE complete, plain sentence (8-22 words) addressed to them as "you" that says what actually happened in their life, so it reads clearly on its own. Never a headline fragment like "School coming up again" — instead e.g. "School has come up again and again, especially the night before classes start." sentence: one more sentence under 35 words adding detail from their notes (when, who, what came alongside it). quote: a short verbatim phrase they wrote ("" if none). noticed: one sentence under 35 words on a link they may not have spotted, only if the notes show it ("" otherwise).
- month: a review of the last 30 days. story: 2-4 sentences on how the month went in their real life. themes: up to 5 real-life things that defined it. steadierDays: what was present on lighter days. harderDays: what was present on heavier days. helpedMost: up to 4 things that helped most (life or Theralink). toCarryForward: one gentle, evidence-based thing worth keeping. Use "" or [] when the notes don't support it.
- If the notes are gibberish or too thin for a section, return an empty array for it.
- kind is "theralink" only for Theralink actions/tools; everything else is "life".
- Name a Theralink activity exactly as the notes name it (e.g. "The Overthinking Moment", "Box breathing practice"). Never shorten it to a bare feeling word such as "Overthinking", never call it "an action", and never mention the date it was marked helpful. Say how often it helped instead (e.g. "The Overthinking Moment helped you twice.").
- Write every sentence so it makes sense to someone reading it cold. If a line would not make sense on its own, leave it out.${buildLanguageInstruction(language, "That means every label, sentence, noticed and month text. Keep quote exactly as they wrote it, in the language they wrote it in, and keep kind and dates exactly as described above.")}`;

  const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "fetch", "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "openai/gpt-6-astra",
      stream: true,
      store: false,
      reasoning: { effort: "low" },
      instructions,
      input: [{ role: "user", content: `Notes:\n${evidence}` }],
      text: { format: { type: "json_schema", name: "progress_insights", strict: true, schema } },
    }),
  });
  if (!res.ok || !res.body) {
    const status = res.status;
    console.error("[progress-insights] gateway", status, await res.text().catch(() => ""));
    return json({ insights: cached?.payload ?? null, reason: status === 402 ? "credits" : status === 429 ? "rate_limited" : "ai_error" }, status === 403 ? status : 200);
  }

  let text = "";
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const ev = JSON.parse(data);
        if (ev.type === "response.output_text.delta" && typeof ev.delta === "string") text += ev.delta;
      } catch { /* ignore */ }
    }
  }

  // deno-lint-ignore no-explicit-any
  let parsed: Record<string, any>;
  try { parsed = JSON.parse(text); } catch { return json({ insights: cached?.payload ?? null, reason: "ai_error" }); }

  // Abstract category names say nothing about someone's real life — drop them.
  const GENERIC = /^(current )?(emotional state|mood|feelings?|energy( levels?)?|emotional support|physical exhaustion|gratitude|stress( levels?)?|wellbeing|mental health|self[- ]care|sleep quality|anxiety|emotions?)$/i;

  // Enforce the evidence rule in code, not just the prompt. A date the model
  // reports is only kept if a real row actually exists on that date — this
  // is the difference between "the AI said two dates" and "two dated rows
  // actually back this," and lets each item carry real source_type/id
  // references instead of just self-reported dates nothing points to.
  const clean = (arr: unknown, max: number) =>
    (Array.isArray(arr) ? arr : [])
      .filter((i) => i && typeof i.label === "string" && typeof i.sentence === "string" && Array.isArray(i.dates))
      .filter((i) => !GENERIC.test(String(i.label).trim()))
      .map((i) => ({
        ...i,
        dates: [...new Set((i.dates as string[]).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && sourcesByDate.has(d)))].sort().reverse(),
      }))
      .filter((i) => i.dates.length >= 2)
      .map((i) => {
        const dates = (i.dates as string[]).slice(0, 8);
        const sources = dates
          .flatMap((d) => (sourcesByDate.get(d) ?? []).map((r) => ({ date: d, type: r.type, id: r.id })))
          .slice(0, 12);
        return {
          label: clip(i.label, 160), sentence: clip(i.sentence, 260), quote: clip(i.quote, 180), noticed: clip(i.noticed, 220),
          mentions: dates.length, dates, kind: i.kind === "theralink" ? "theralink" : "life", sources,
        };
      })
      .slice(0, max);
  const m = parsed.month ?? {};
  const strList = (a: unknown, n: number) => (Array.isArray(a) ? a : []).map((x) => clip(x, 200)).filter(Boolean).slice(0, n);
  const insights = {
    patterns: clean(parsed.patterns, 5),
    goingWell: clean(parsed.goingWell, 5),
    changing: clean(parsed.changing, 4),
    helps: clean(parsed.helps, 6),
    month: {
      story: clip(m.story, 600),
      themes: strList(m.themes, 5),
      steadierDays: clip(m.steadierDays, 300),
      harderDays: clip(m.harderDays, 300),
      helpedMost: strList(m.helpedMost, 4),
      toCarryForward: clip(m.toCarryForward, 300),
    },
  };
  await db.from("progress_insight_cache").upsert({ user_id: userId, day: today, source_hash: sourceHash, payload: insights });
  return json({ insights });
}
