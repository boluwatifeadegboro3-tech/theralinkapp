import { checkInInput } from "../_shared/guidance-input.ts";
import { checkInCoverage } from "../_shared/checkin-coverage.ts";
import { opusText } from "../_shared/opus.ts";
import { earlyQuestion } from "../_shared/early-question.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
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
import { NOT_SURE_RULE, gatherStory } from "../_shared/person-story.ts";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { DAY_RULE, dayName, namedBodyZones } from "../_shared/said-in-words.ts";
import { consentAllows, getAiConsent, requireAiConsent } from "../_shared/ai-consent.ts";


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
    const [ccRlUser, ccRlIp] = await Promise.all([
      checkRateLimit(`converse-checkin:user:${user.id}`, 20, 60),
      checkRateLimit(`converse-checkin:ip:${ccIp}`, 60, 60),
    ]);
    if (!ccRlUser.allowed || !ccRlIp.allowed) {
      return json({ error: "Too many requests." }, 429);
    }

    const input = checkInInput.safeParse(await req.json().catch(() => ({})));
    if (!input.success) return new Response(JSON.stringify({ error: 'Invalid guidance request' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const body = input.data;
    const rawTurns = Array.isArray(body?.turns) ? body.turns : [];
    const turns: Turn[] = rawTurns
      .filter((t: any) => t && typeof t.question === "string" && typeof t.answer === "string")
      .slice(0, 40)
      .map((t: any) => ({
        question: String(t.question).slice(0, 1000),
        answer: String(t.answer).slice(0, 10000),
      }));
    const band = body.time_band ?? "afternoon";
    const forceFinish = body?.finish === true;


    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Everything is read at once, so the question is not kept waiting; nothing goes to the AI without consent.
    const [ccConsentDenied, profileRes, checkinRes, consent] = await Promise.all([
      requireAiConsent(admin, user.id, "personalization", corsHeaders),
      admin
        .from("profiles")
        .select("nickname, life_experiences, custom_focus_areas, onboarding_goals, custom_onboarding_goals, focus_areas_updated_at, pronouns, tone_preferences, focus_area_context")
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("check_ins")
        .select("mood_int, feeling_tags, carrying_tag, created_at")
        .eq("user_id", user.id)
        .eq("entry_type", "check_in")
        .order("created_at", { ascending: false })
        .limit(8),
      getAiConsent(admin, user.id),
    ]);
    if (ccConsentDenied) return ccConsentDenied;

    const profile = (profileRes.data ?? {}) as any;
    const recent = ((checkinRes.data as any[]) ?? []).filter(Boolean);
    const story = await gatherStory(admin, user.id, body?.timezone, {
      memory: consentAllows(consent, "memory"),
      goals: [...(Array.isArray(profile?.onboarding_goals) ? profile.onboarding_goals : []), ...(Array.isArray(profile?.custom_onboarding_goals) ? profile.custom_onboarding_goals : [])],
    });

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
      .slice(0, 40);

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

    const timezone = body?.timezone;
    const context: string[] = [`Today is ${dayName(new Date(), timezone)}. Time of day: ${String(band).replace("_", " ")}.`];
    if (profile?.nickname) context.push(`They go by: ${profile.nickname}.`);
    if (focusAreas.length) {
      context.push(`What they are working on: ${focusAreas.map((f) => String(f).replace(/[_-]+/g, " ")).join(", ")}.`);
      const fctx = profile?.focus_area_context && typeof profile.focus_area_context === "object" ? profile.focus_area_context as Record<string, unknown> : {};
      const fnotes = Object.entries(fctx).filter(([, v]) => typeof v === "string" && (v as string).trim()).map(([k, v]) => `${k.replace(/[_-]+/g, " ")}: "${String(v)}"`);
      if (fnotes.length) context.push(`Their own notes about these areas (follow up on these specific situations; cover each area they chose before finishing): ${fnotes.join("; ")}.`);
    }
    if (profile?.focus_areas_updated_at) context.push(`Their focus areas were last updated at ${profile.focus_areas_updated_at}.`);
    if (trend) context.push(`Mood across recent check-ins: ${trend}.`);
    if (tags.length) context.push(`Feelings they have recorded lately: ${tags.join(", ")}.`);
    if (recurringTag && recurringTag[1] >= 2) {
      context.push(`Recurring theme in recent check-ins: ${recurringTag[0].replace(/[_-]+/g, " ")} (mentioned ${recurringTag[1]} of the last ${recent.length} check-ins).`);
    }
    if (story) context.push(`Everything they told Theralink in the last two weeks:\n${story}`);
    context.push(
      turns.length
        ? `Conversation so far, all said today:\n${turns.map((t) => `Q: ${t.question}\nA: ${t.answer}`).join("\n")}`
        : "The conversation has not started yet.",
    );
    if (forceFinish) context.push("You have enough now. Finish this check-in.");

    const system = `${THERA_CORE}

Right now you are running a short daily mental-health check-in as a conversation.

Your job on each call: either ask ONE next question, or finish.

How to be with them:
- Be the person who remembers. You have read everything they told Theralink, you care how it turned out, and you are curious about their life, not only their problems. Warm and unhurried, never a form. Do not claim to be human, a friend, or their clinician.

Asking:
- Start with what is unfinished. If they told you about something that has happened since (an interview, a hard talk, an appointment, a bad night, a step they were going to try), ask how it went before anything new. If something they tried did not help, take that seriously.
- Follow what they actually just said. If they mention their sister, ask about her. Never ask something they already answered today or in what you were given; ask what has changed instead.
- Ask about the real situation: who, what happened, what was said, what they are dreading, what they wish were different, what made it a little easier. Not only "how does that feel".
- Across the check-in, cover EVERYTHING they chose as a focus area, wrote in their notes, raised today, or left open last time. What they say today is the strongest signal, and a new concern matters even when it fits no saved area; never force it into one.
- Cover it as one conversation, not a list. One question may gently bring together two or three areas that belong together in their life (for example poor sleep and a worry about work), and an area they have clearly answered needs no question of its own. Ask one thing at a time, and let them skip or stop.
- The opening question must come from something specific: an unfinished event, their own words, or their note about a focus area. If you know what they go by, use their name in it about half the time.
- First say in a few words that you took in the detail they just shared, when that is natural, then ask. Everything in "question" together is 8-45 words, second person, plain warm English, and ends with a question mark. No jargon, no emojis, no quotation marks, no lists.
- ${NOT_SURE_RULE} Offer something concrete to choose from (when it is worst, who is around, the body, a day this week that was harder), and give tappable answers.
- Never fabricate a detail that was not given to you, and never say how you know something ("I see in your records").
- NEVER start a question with "Since" and never use a "Since you…/Since that…" clause anywhere. Vary how questions begin, and do not reuse the opening structure of any earlier question in this conversation.
- ${DAY_RULE}
- Never link two things the person mentioned as cause and effect (e.g. tense shoulders and an argument) unless they made that link themselves.
- If a question could be asked of anyone, it is the wrong question. Write it again for this person.
- Offer up to 4 very short tappable answers (2-5 words each) that a person might realistically give. Never offer them for the very first question.

Finishing:
- Continue while any saved focus area, or anything they raised, has not been talked about. Finish sooner if they are clearly done or ask to stop.
- The summary is 1-3 sentences saying back what you heard in this conversation, and nothing else. Their focus areas, notes and everything they told Theralink before today are background for your questions: never put them in the summary, except to get the day right for something they brought up today. Name the situation, how it feels, and what they appear to need, but only when their words support it. Do not infer childhood causes, attachment, self-worth, diagnoses, severity, or hidden motives. No advice, prediction, or questions. Never mention their body unless they did. The rule about days applies here too.

Also estimate, from what they said:
- mood_int and stress_int on a 1-10 scale (mood: 10 is good; stress: 10 is very stressed)
- feeling_tags: 1-5 single lower-case feeling words they expressed
- themes: 1-4 short lower-case topic words (e.g. work, sleep, grief)
- body_zones: only parts of the body they named themselves today. Each item has zone (one of head, throat_chest, stomach, shoulders, hands, legs) and words (their exact words naming that part, copied from their answer). A feeling such as nervous, sad or tired is not a part of the body. Return [] when they named none.
- addressed_focus_areas: exact saved area ids explicitly discussed, already answered, or explicitly skipped in TODAY'S conversation (one answer may address several). Background notes alone do not count as discussed.
- concerns: every distinct issue they selected or wrote about. Each item has a stable lower-case id, a plain label, a short verbatim-or-close evidence phrase, and covered=true only when the conversation understood its emotional impact or immediate need.
- uncovered_concerns: ids of concerns that still need one follow-up question
- carrying_tag: which ONE of their saved focus areas today's check-in is mostly about. Use the exact string from the list of what they are working on. When a recurring theme is given and it plausibly connects to what they said today, prefer it over guessing — but still return null rather than force a fit when none of the saved focus areas genuinely matches what they said. Never invent a new one.

Return ONLY JSON:
{"done":boolean,"question":string|null,"suggestions":string[],"summary":string|null,"mood_int":number|null,"stress_int":number|null,"feeling_tags":string[],"themes":string[],"body_zones":[{"zone":string,"words":string}],"concerns":[{"id":string,"label":string,"evidence":string,"covered":boolean}],"uncovered_concerns":string[],"addressed_focus_areas":string[],"carrying_tag":string|null}${buildTonePrompt(profile)}${buildLanguageInstruction(body?.language, "Only \"question\", \"summary\" and \"suggestions\" are shown to the person and must be in that language. Every other field (feeling_tags, themes, body_zones, concerns[].id, carrying_tag) is an internal category value matched elsewhere in the app by its exact English string — always keep those in English, in the vocabulary already specified above, regardless of the response language.")}`;

    const read = (raw: string): any => {
      try { return JSON.parse(String(raw).replace(/^```(?:json)?|```$/g, "").trim()); } catch { return null; }
    };
    const answer = async (onText?: (soFar: string) => void): Promise<Record<string, unknown>> => {
    let parsed: any = read(await opusText(system, context.join("\n"), onText));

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

    const concernsOf = (from: any): Concern[] => Array.isArray(from?.concerns)
      ? from.concerns.map((item: any, index: number) => ({
          id: clean(item?.id).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || `concern_${index + 1}`,
          label: clean(item?.label).slice(0, 60),
          evidence: clean(item?.evidence).slice(0, 180),
          covered: item?.covered === true,
        })).filter((item: Concern) => item.label).slice(0, 12)
      : [];
    // Finishing early, or answering with nothing to ask, used to end in three stock
    // questions. Ask once more, naming what has not been talked about.
    const waiting = (from: any) => {
      const list = concernsOf(from);
      const cover = checkInCoverage(focusAreas, from?.addressed_focus_areas, list, forceFinish);
      return { list, cover, open: [...new Set([...strArr(from?.uncovered_concerns, 12), ...cover.missingConcerns])] };
    };
    const needsAnother = (from: any) => {
      if (!from) return true;
      if (forceFinish) return false;
      const { cover, open } = waiting(from);
      return !clean(from.question) && !(from.done === true && cover.canFinish && open.length === 0);
    };
    if (needsAnother(parsed)) {
      const { list, cover, open } = waiting(parsed);
      const left = [...cover.missingAreas.map((a) => a.replace(/[_-]+/g, " ")), ...open.map((id) => list.find((c) => c.id === id)?.label ?? id.replace(/_/g, " "))];
      const again = read(await opusText(system, [...context, forceFinish
        ? "Your last reply could not be read. Finish this check-in and return only the JSON."
        : `Do not finish yet. Not talked about so far: ${left.slice(0, 12).join("; ") || "nothing in particular"}. Ask the one question that matters most about these, in your usual way, with "done": false.`].join("\n")).catch(() => ""));
      if (again) parsed = again;
    }
    if (!parsed) return { source: "unparseable", missing_areas: focusAreas.slice(0, 40) };

    const question = clean(parsed.question);
    const concerns = concernsOf(parsed);
    const uncovered = strArr(parsed.uncovered_concerns, 12);
    // Only ever a focus area the person actually saved — never a new label.
    const rawCarrying = clean(parsed.carrying_tag);
    const carryingTag = focusAreas.find(
      (f) => f.toLowerCase() === rawCarrying.toLowerCase(),
    ) ?? null;
    const coverage = checkInCoverage(focusAreas, parsed.addressed_focus_areas, concerns, forceFinish);
    const done = forceFinish || (parsed.done === true && uncovered.length === 0 && coverage.canFinish);
    if (!done && !question) return { source: "incomplete_coverage", missing_areas: coverage.missingAreas };

    return {
      source: "ai",
      done,
      question: done ? null : question,
      suggestions: done
        ? []
        : (Array.isArray(parsed.suggestions)
          ? parsed.suggestions.map((s: unknown) => clean(s)).filter((s: string) => s && s.length <= 40).slice(0, 4)
          : []),
      summary: done ? clean(parsed.summary) || null : null,
      // Before they have answered anything there is nothing to rate: a guess here showed as a very low day.
      mood_int: turns.length ? num(parsed.mood_int) : null,
      stress_int: turns.length ? num(parsed.stress_int) : null,
      feeling_tags: strArr(parsed.feeling_tags, 5),
      themes: strArr(parsed.themes, 4),
      concerns,
      uncovered_concerns: [...new Set([...uncovered, ...coverage.missingConcerns])],
      unaddressed_focus_areas: coverage.missingAreas,
      carrying_tag: carryingTag,
      focus_areas: focusAreas,
      focus_areas_updated_at: profile?.focus_areas_updated_at ?? null,
      body_zones: namedBodyZones(parsed.body_zones, turns.map((t) => t.answer), strArr(parsed.feeling_tags, 5)),
    };
    };

    if (body.stream !== true) return json(await answer());
    // Two lines: the question as soon as it is written, then everything about it.
    const encoder = new TextEncoder();
    return new Response(new ReadableStream({
      async start(controller) {
        const send = (line: unknown) => { try { controller.enqueue(encoder.encode(`data: ${JSON.stringify(line)}\n\n`)); } catch { /* they left */ } };
        let asked = false;
        try {
          const all = await answer((soFar) => {
            if (asked || forceFinish) return;
            const early = earlyQuestion(soFar);
            if (early) { asked = true; send({ source: "early", ...early }); }
          });
          send(all);
        } catch (e) {
          console.error("converse-checkin error", e);
          send({ source: "error" });
        }
        try { controller.close(); } catch { /* already closed */ }
      },
    }), { headers: { ...corsHeaders, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
  } catch (e) {
    console.error("converse-checkin error", e);
    return json({ source: "error" });
  }
});
