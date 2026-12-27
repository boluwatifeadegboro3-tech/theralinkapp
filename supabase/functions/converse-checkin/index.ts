// converse-checkin
// Thera's side of the check-in conversation.
//
// Given the turns so far (plus this person's focus areas, recent check-ins and
// mood trend), it returns the NEXT question to ask — written from what they
// actually just said — or, when it has enough, a short "what we heard"
// summary with the structured signals the check-in needs to save.
//
// The caller always has a deterministic fallback, so a gateway failure never
// stalls or loses a check-in.

import { THERA_CORE } from "../_shared/thera-persona.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { buildTonePrompt } from "../_shared/tone.ts";
import { recentMomentWriting, formatMomentWriting } from "../_shared/moment-writing.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { DAY_RULE, dayName, namedBodyZones, whenSaid } from "../_shared/said-in-words.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Turn = { question: string; answer: string };
type Concern = { id: string; label: string; evidence: string; covered: boolean };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function trendOf(moods: number[]): "improving" | "worsening" | "steady" | null {
  if (moods.length < 4) return null;
  const half = Math.ceil(moods.length / 2);
  const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const diff = avg(moods.slice(0, half)) - avg(moods.slice(half));
  if (diff >= 1) return "improving";
  if (diff <= -1) return "worsening";
  return "steady";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { data: userData, error: userErr } = await verifyJwt(req.headers.get("Authorization"));
    if (userErr || !userData?.user) return json({ error: "unauthorized" }, 401);
    const user = userData.user;

    const ccIp = ipPrefixFromRequest(req);
    const ccRlUser = await checkRateLimit(`converse-checkin:user:${user.id}`, 20, 60);
    const ccRlIp = await checkRateLimit(`converse-checkin:ip:${ccIp}`, 60, 60);
    if (!ccRlUser.allowed || !ccRlIp.allowed) {
      return json({ error: "Too many requests." }, 429);
    }

    const body = await req.json().catch(() => ({}));
    const rawTurns = Array.isArray(body?.turns) ? body.turns : [];
    const turns: Turn[] = rawTurns
      .filter((t: any) => t && typeof t.question === "string" && typeof t.answer === "string")
      .slice(0, 10)
      .map((t: any) => ({
        question: String(t.question).slice(0, 300),
        answer: String(t.answer).slice(0, 1500),
      }));
    const band = ["morning", "afternoon", "evening", "late_night"].includes(body?.time_band)
      ? body.time_band
      : "afternoon";
    const forceFinish = body?.finish === true || turns.length >= 8;

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ source: "no_key" });

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const ccConsentDenied = await requireAiConsent(admin, user.id, "personalization", corsHeaders);
    if (ccConsentDenied) return ccConsentDenied;

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const [profileRes, checkinRes, chatConvRes] = await Promise.all([
      admin
        .from("profiles")
        .select("nickname, life_experiences, custom_focus_areas, focus_areas_updated_at, pronouns, tone_preferences, focus_area_context")
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("check_ins")
        .select("mood_int, feeling_tags, reflection_text, free_text, one_sentence, carrying_tag, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8),
      // Recent Thera-chat conversations — used below to pull in what they
      // actually told Thera, same signal support-chat already reads for
      // its own context.
      admin
        .from("chat_conversations")
        .select("id, updated_at")
        .eq("user_id", user.id)
        .gte("updated_at", sevenDaysAgo)
        .order("updated_at", { ascending: false })
        .limit(5),
    ]);

    const profile = (profileRes.data ?? {}) as any;
    const recent = ((checkinRes.data as any[]) ?? []).filter(Boolean);

    const recentConvIds = ((chatConvRes.data as any[]) ?? []).map((c) => c?.id).filter(Boolean);
    let recentChatMessages: { text: string; at: unknown }[] = [];
    if (recentConvIds.length) {
      const { data: msgRows } = await admin
        .from("chat_messages")
        .select("role, content, created_at")
        .in("conversation_id", recentConvIds)
        .eq("role", "user")
        .order("created_at", { ascending: false })
        .limit(8);
      recentChatMessages = ((msgRows as any[]) ?? [])
        .map((m) => ({ text: typeof m?.content === "string" ? m.content.trim() : "", at: m?.created_at }))
        .filter((m) => m.text);
    }

    const selectedFocus = (Array.isArray(profile?.life_experiences) ? profile.life_experiences : [])
      .flatMap((group: any) => {
        if (typeof group === "string") return [group];
        if (Array.isArray(group?.items)) {
          return group.items.map((item: any) => typeof item === "string" ? item : item?.id ?? "");
        }
        return typeof group?.id === "string" ? [group.id] : [];
      });
    const focusAreas: string[] = [...selectedFocus, ...(Array.isArray(profile?.custom_focus_areas) ? profile.custom_focus_areas : [])]
      .map((value) => String(value).trim())
      .filter(Boolean)
      .slice(0, 16);

    const moods = recent.map((r) => r.mood_int).filter((m): m is number => typeof m === "number");
    const trend = trendOf(moods);
    const tags = [...new Set(recent.flatMap((r) => (Array.isArray(r.feeling_tags) ? r.feeling_tags : [])))].slice(0, 8);

    // A theme that keeps coming back across recent check-ins — lets Thera
    // open with real continuity ("you mentioned X a few times recently")
    // instead of a generic question, and lowers how often it has to fall
    // back to "not sure which area this belongs to".
    const tagCounts = new Map<string, number>();
    for (const r of recent) {
      const tag = typeof r.carrying_tag === "string" ? r.carrying_tag.trim() : "";
      if (tag) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
    const recurringTag = [...tagCounts.entries()].sort((a, b) => b[1] - a[1])[0];

    // Up to 3 recent snippets in their own words (not just the single
    // latest one) so Thera has real prior material to reference —
    // prioritizing ones tied to the recurring theme when there is one.
    const snippetOf = (r: any): string | null => {
      const v = r.reflection_text || r.one_sentence || r.free_text;
      return typeof v === "string" && v.trim() ? v.trim() : null;
    };
    const withSnippets = recent
      .map((r) => ({ snippet: snippetOf(r), at: r.created_at, tag: typeof r.carrying_tag === "string" ? r.carrying_tag.trim() : "" }))
      .filter((r) => r.snippet);
    const prioritized = recurringTag
      ? [...withSnippets.filter((r) => r.tag === recurringTag[0]), ...withSnippets.filter((r) => r.tag !== recurringTag[0])]
      : withSnippets;
    const recentSnippets = prioritized.slice(0, 3).map((r) => ({ text: r.snippet as string, at: r.at }));

    const timezone = body?.timezone;
    const dated = (s: { text: string; at: unknown }) => `- (${whenSaid(s.at, timezone)}) "${s.text.slice(0, 220)}"`;
    const context: string[] = [`Today is ${dayName(new Date(), timezone)}. Time of day: ${String(band).replace("_", " ")}.`];
    if (profile?.nickname) context.push(`They go by: ${profile.nickname}.`);
    if (focusAreas.length) {
      context.push(`What they are working on: ${focusAreas.map((f) => String(f).replace(/[_-]+/g, " ")).join(", ")}.`);
      const fctx = profile?.focus_area_context && typeof profile.focus_area_context === "object" ? profile.focus_area_context as Record<string, unknown> : {};
      const fnotes = Object.entries(fctx).filter(([, v]) => typeof v === "string" && (v as string).trim()).map(([k, v]) => `${k.replace(/[_-]+/g, " ")}: "${String(v).slice(0, 200)}"`).slice(0, 8);
      if (fnotes.length) context.push(`Their own notes about these areas (follow up on these specific situations; cover each area they chose before finishing): ${fnotes.join("; ")}.`);
    }
    if (profile?.focus_areas_updated_at) context.push(`Their focus areas were last updated at ${profile.focus_areas_updated_at}.`);
    if (trend) context.push(`Mood across recent check-ins: ${trend}.`);
    if (tags.length) context.push(`Feelings they have recorded lately: ${tags.join(", ")}.`);
    if (recurringTag && recurringTag[1] >= 2) {
      context.push(`Recurring theme in recent check-ins: ${recurringTag[0].replace(/[_-]+/g, " ")} (mentioned ${recurringTag[1]} of the last ${recent.length} check-ins).`);
    }
    if (recentSnippets.length) {
      context.push(`Things they wrote in recent check-ins, most relevant first:\n${recentSnippets.map(dated).join("\n")}`);
    }
    if (recentChatMessages.length) {
      context.push(`Things they've told Thera-chat recently, most relevant first:\n${recentChatMessages.map(dated).join("\n")}`);
    }
    context.push(
      turns.length
        ? `Conversation so far, all said today:\n${turns.map((t) => `Q: ${t.question}\nA: ${t.answer}`).join("\n")}`
        : "The conversation has not started yet.",
    );
    {
      const mw = formatMomentWriting(await recentMomentWriting(admin, user.id, 14, 8).catch(() => []));
      if (mw) context.push(`Things they wrote recently in moments and exercises (their own words; use only when relevant to what they are doing now, never quote back verbatim at length):\n${mw}`);
    }
    if (forceFinish) context.push("You have enough now. Finish this check-in.");

    const system = `${THERA_CORE}

Right now you are running a short daily mental-health check-in as a conversation.

Your job on each call: either ask ONE next question, or finish.

Asking:
- The question must follow what they actually just said. If they mention their sister, ask about that. If they mention not sleeping, ask about sleep. Never ask something they already answered.
- Treat what they say today as the strongest signal, but EVERY question must connect to at least one of their saved focus areas (what they are working on) and their own notes about it. Never ask a question unrelated to their focus areas.
- Across the check-in, cover ALL of their saved focus areas, one at a time, using their own notes for each. Do not finish until each focus area has had at least one question, unless they clearly ask to stop. If there are many areas, combine closely related ones naturally in one question.
- The opening question must name or clearly refer to one of their focus areas (the one most relevant to recent signals).
- Track every distinct concern they mention. Before finishing, make sure each concern has been acknowledged and understood enough to offer one relevant next step. Ask about an uncovered concern before asking for more detail on an already-covered one.
- 5-18 words, second person, plain warm English, ends with a question mark. No jargon, no emojis, no quotation marks, no lists.
- If nothing has been said yet, open with a question shaped by what they are working on, the time of day, and — when given — the recurring theme, a recent check-in snippet, or something they told Thera-chat recently, so it reads as a real continuation rather than a generic prompt. Never fabricate a detail that was not actually given to you. When you know what they go by, use their name in this opening question about half the time — enough to feel like someone who knows them, not so often it feels scripted.
- NEVER start a question with "Since" and never use a "Since you…/Since that…" clause anywhere. Vary how questions begin (e.g. "How has…", "What's…", "When…", "Is there…"), and do not reuse the opening structure of any earlier question in this conversation.
- ${DAY_RULE}
- Never link two things the person mentioned as cause and effect (e.g. tense shoulders and an argument) unless they made that link themselves. Ask about one thing at a time, in their own words.
- Things they've told Thera-chat recently are the same kind of signal as a recurring check-in theme — weave them in naturally when relevant, the way you'd remember a real conversation, never as "I see in our records" or similar.
- Write every question like a specific, curious follow-up a person who has actually been listening would ask — never a generic template question that could apply to anyone.
- Offer up to 4 very short tappable answers (2-5 words each) that a person might realistically give. Never offer them for the very first question.

Finishing:
- Usually finish after 3 to 7 exchanges, but continue while any saved focus area or distinct concern remains uncovered. Finish sooner if they are clearly done.
- The summary is 1-3 sentences saying back what you heard in this conversation, and nothing else. Their focus areas, notes, earlier check-ins and Thera-chat messages are background for your questions: never put them in the summary, except to get the day right for something they brought up today. Name the situation, how it feels, and what they appear to need, but only when their words support it. Do not infer childhood causes, attachment, self-worth, diagnoses, severity, or hidden motives. No advice, prediction, or questions. Never mention their body unless they did. The rule about days applies here too.

Also estimate, from what they said:
- mood_int and stress_int on a 1-10 scale (mood: 10 is good; stress: 10 is very stressed)
- feeling_tags: 1-5 single lower-case feeling words they expressed
- themes: 1-4 short lower-case topic words (e.g. work, sleep, grief)
- body_zones: only parts of the body they named themselves today. Each item has zone (one of head, throat_chest, stomach, shoulders, hands, legs) and words (their exact words naming that part, copied from their answer). A feeling such as nervous, sad or tired is not a part of the body. Return [] when they named none.
- concerns: every distinct issue they selected or wrote about. Each item has a stable lower-case id, a plain label, a short verbatim-or-close evidence phrase, and covered=true only when the conversation understood its emotional impact or immediate need.
- uncovered_concerns: ids of concerns that still need one follow-up question
- carrying_tag: which ONE of their saved focus areas today's check-in is mostly about. Use the exact string from the list of what they are working on. When a recurring theme is given and it plausibly connects to what they said today, prefer it over guessing — but still return null rather than force a fit when none of the saved focus areas genuinely matches what they said. Never invent a new one.

Return ONLY JSON:
{"done":boolean,"question":string|null,"suggestions":string[],"summary":string|null,"mood_int":number|null,"stress_int":number|null,"feeling_tags":string[],"themes":string[],"body_zones":[{"zone":string,"words":string}],"concerns":[{"id":string,"label":string,"evidence":string,"covered":boolean}],"uncovered_concerns":string[],"carrying_tag":string|null}${buildTonePrompt(profile)}${buildLanguageInstruction(body?.language, "Only \"question\", \"summary\" and \"suggestions\" are shown to the person and must be in that language. Every other field (feeling_tags, themes, body_zones, concerns[].id, carrying_tag) is an internal category value matched elsewhere in the app by its exact English string — always keep those in English, in the vocabulary already specified above, regardless of the response language.")}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        // Lite model: this is a short, tightly-scoped JSON reply and the
        // person is waiting on it between every question.
        model: "google/gemini-3.1-flash-lite",
        messages: [
          { role: "system", content: system },
          { role: "user", content: context.join("\n") },
        ],
        temperature: 0.7,
        max_tokens: 400,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      console.warn("converse-checkin gateway", res.status, await res.text().catch(() => ""));
      // 200 on purpose: the check-in has a built-in question fallback, so an
      // AI outage (incl. 402 out of credits) must never surface as an error.
      return json({ source: res.status === 429 ? "rate_limited" : res.status === 402 ? "credits_exhausted" : "gateway_error" }, 200);
    }

    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content ?? "{}";
    let parsed: any = {};
    try {
      parsed = JSON.parse(String(raw).replace(/^```(?:json)?|```$/g, "").trim());
    } catch {
      return json({ source: "unparseable" });
    }

    const clean = (s: unknown) =>
      typeof s === "string" ? s.trim().replace(/^["'“”]+|["'“”]+$/g, "").trim() : "";
    const strArr = (v: unknown, max: number) =>
      Array.isArray(v)
        ? v.map((x) => clean(x).toLowerCase()).filter((x) => x && x.length <= 40).slice(0, max)
        : [];
    const num = (v: unknown) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(1, Math.min(10, Math.round(n))) : null;
    };

    const question = clean(parsed.question);
    const concerns: Concern[] = Array.isArray(parsed.concerns)
      ? parsed.concerns.map((item: any, index: number) => ({
          id: clean(item?.id).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || `concern_${index + 1}`,
          label: clean(item?.label).slice(0, 60),
          evidence: clean(item?.evidence).slice(0, 180),
          covered: item?.covered === true,
        })).filter((item: Concern) => item.label).slice(0, 12)
      : [];
    const uncovered = strArr(parsed.uncovered_concerns, 12);
    // Only ever a focus area the person actually saved — never a new label.
    const rawCarrying = clean(parsed.carrying_tag);
    const carryingTag = focusAreas.find(
      (f) => f.toLowerCase() === rawCarrying.toLowerCase(),
    ) ?? null;
    const done = forceFinish || ((parsed.done === true || !question) && uncovered.length === 0);

    return json({
      source: "ai",
      done,
      question: done ? null : question,
      suggestions: done
        ? []
        : (Array.isArray(parsed.suggestions)
          ? parsed.suggestions.map((s: unknown) => clean(s)).filter((s: string) => s && s.length <= 40).slice(0, 4)
          : []),
      summary: done ? clean(parsed.summary) || null : null,
      mood_int: num(parsed.mood_int),
      stress_int: num(parsed.stress_int),
      feeling_tags: strArr(parsed.feeling_tags, 5),
      themes: strArr(parsed.themes, 4),
      concerns,
      uncovered_concerns: uncovered,
      carrying_tag: carryingTag,
      focus_areas: focusAreas,
      focus_areas_updated_at: profile?.focus_areas_updated_at ?? null,
      body_zones: namedBodyZones(parsed.body_zones, turns.map((t) => t.answer), strArr(parsed.feeling_tags, 5)),
    });
  } catch (e) {
    console.error("converse-checkin error", e);
    return json({ source: "error" });
  }
});
