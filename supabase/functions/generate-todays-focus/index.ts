import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_TOOLS = ["moment", "journal", "reflect", "thera_ai", "ritual", "ground", "breathe", "none"] as const;
type Tool = typeof ALLOWED_TOOLS[number];

const ALLOWED_ROUTES = new Set<string>([
  "/journal?compose=1",
  "/journal/new",
  "/reflect",
  "/emergency-calm?start=breathing",
  "/emergency-calm?start=grounding",
  "/emergency-calm?start=body-scan",
  "/ritual/evening",
  "/thera",
  "/check-in",
  "none",
]);

const TOOL_DEFAULT_ROUTE: Record<Tool, string> = {
  moment: "/emergency-calm?start=grounding",
  journal: "/journal/new",
  reflect: "/reflect",
  thera_ai: "/thera",
  ritual: "/ritual/evening",
  ground: "/emergency-calm?start=grounding",
  breathe: "/emergency-calm?start=breathing",
  none: "none",
};

const WHEN_VALUES = ["Right now", "Later today", "Tonight"] as const;
type When = typeof WHEN_VALUES[number];

interface Step {
  when: When;
  instruction: string;
  tool: Tool;
  route: string;
}

interface FocusShape {
  theme: string;
  opening_line: string;
  steps: Step[];
  continuity_note?: string;
}

type SlotKey = "right_now" | "later_today" | "tonight";
const SLOT_KEYS: SlotKey[] = ["right_now", "later_today", "tonight"];
const SLOT_TO_WHEN: Record<SlotKey, When> = {
  right_now: "Right now",
  later_today: "Later today",
  tonight: "Tonight",
};
const WHEN_TO_SLOT: Record<When, SlotKey> = {
  "Right now": "right_now",
  "Later today": "later_today",
  "Tonight": "tonight",
};

interface Completion {
  slot: SlotKey;
  tool_used: string;
  completed_at: string;
  note?: string;
}

function localDateFromBody(body: any): string {
  const raw = typeof body?.local_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.local_date)
    ? body.local_date
    : null;
  if (raw) return raw;
  return new Date().toISOString().slice(0, 10);
}

function clean(s: unknown): string {
  return typeof s === "string" ? s.trim() : "";
}

function normaliseTool(t: unknown): Tool {
  return ALLOWED_TOOLS.includes(t as Tool) ? (t as Tool) : "none";
}

function normaliseRoute(r: unknown, tool: Tool): string {
  const candidate = clean(r);
  if (candidate && ALLOWED_ROUTES.has(candidate)) return candidate;
  return TOOL_DEFAULT_ROUTE[tool];
}

const BANNED_OPENING_PATTERNS: RegExp[] = [
  /has been with you/i,
  /has been part of your/i,
  /^because\s+[a-z]/, // "because i ..." lowercase pronoun after "because"
  /\bi am\b/i,        // raw first-person echo from custom focus
  /\bi'?m\b/i,
];

function isBadOpening(opening: string, customAreas: string[]): boolean {
  if (!opening) return true;
  if (BANNED_OPENING_PATTERNS.some((rx) => rx.test(opening))) return true;
  const low = opening.toLowerCase();
  for (const c of customAreas) {
    const t = String(c || "").trim().toLowerCase();
    if (t.length >= 6 && low.includes(t)) return true; // verbatim echo
  }
  // Must read like a sentence and start capitalised.
  const first = opening.trimStart()[0];
  if (!first || first !== first.toUpperCase()) return true;
  return false;
}

function sanitiseOpening(opening: string): string {
  let s = opening.replace(/\s+/g, " ").trim();
  // Capitalise first letter.
  if (s.length > 0) s = s[0].toUpperCase() + s.slice(1);
  // Replace lone lowercase "i" with "I".
  s = s.replace(/\bi\b/g, "I");
  return s;
}

function validateFocus(raw: any, customAreas: string[] = []): FocusShape | null {
  if (!raw || typeof raw !== "object") return null;
  const theme = clean(raw.theme);
  const opening = sanitiseOpening(clean(raw.opening_line ?? raw.opening));
  const stepsRaw = Array.isArray(raw.steps) ? raw.steps : [];
  if (!theme || !opening || stepsRaw.length !== 3) return null;
  if (isBadOpening(opening, customAreas)) return null;
  const steps: Step[] = stepsRaw.map((s: any, i: number): Step => {
    const tool = normaliseTool(s?.tool);
    return {
      when: WHEN_VALUES[i],
      instruction: clean(s?.instruction).slice(0, 220),
      tool,
      route: normaliseRoute(s?.route, tool),
    };
  });
  if (steps.some((s) => !s.instruction)) return null;
  const continuity = clean(raw.continuity_note).slice(0, 90);
  return {
    theme: theme.slice(0, 80),
    opening_line: opening.slice(0, 200),
    steps,
    continuity_note: continuity || undefined,
  };
}

function buildFallback(focusAreas: string[], _customAreas: string[]): FocusShape {
  const hay = focusAreas.map((s) => String(s).toLowerCase()).join(" ");
  let theme = "Coming back to yourself today";
  let opening = "Today, you don't have to solve anything. Just be where you are.";
  let firstInstr = "Take four slow breaths before you open anything else today.";
  let firstTool: Tool = "breathe";
  if (/anxiet|panic|spiral|overthink|scared|fear|worry/.test(hay)) {
    theme = "Slowing the spiral";
    opening = "Your mind has been moving fast lately. Today, you get to slow it down by one notch.";
    firstInstr = "Take four slow breaths before you open anything else today.";
    firstTool = "breathe";
  } else if (/grief|loss|miss/.test(hay)) {
    theme = "Carrying grief gently";
    opening = "Grief doesn't keep a schedule. Today, let it sit beside you without arguing with it.";
    firstInstr = "Name the person, moment, or thing you're missing today. Just the name.";
    firstTool = "journal";
  } else if (/burnout|overwhelm|stress|exhaust|tired/.test(hay)) {
    theme = "Letting today be a little smaller";
    opening = "You've been carrying a lot. Today's job is to put one thing down.";
    firstInstr = "Write the one thing sitting heaviest right now. Don't explain it. Just name it.";
    firstTool = "journal";
  } else if (/relationship|family|connection|lonely/.test(hay)) {
    theme = "Holding what's relational";
    opening = "The people in your life take up real space. Today, give that space a name.";
    firstInstr = "Write the name of one person on your mind. Add one word for how it feels.";
    firstTool = "journal";
  }
  return {
    theme,
    opening_line: opening,
    steps: [
      { when: "Right now", instruction: firstInstr, tool: firstTool, route: TOOL_DEFAULT_ROUTE[firstTool] },
      { when: "Later today", instruction: "Step outside for two minutes. Don't bring your phone.", tool: "none", route: "none" },
      { when: "Tonight", instruction: "Put your phone down at 9pm tonight. Just for an hour.", tool: "ritual", route: "/ritual/evening" },
    ],
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    const user = userData?.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let body: any = {};
    try { body = await req.json(); } catch { /* ignore */ }
    const force = body?.force === true;
    const preserveHeader = body?.preserve_header === true;
    const preserveCompleted = body?.preserve_completed !== false; // default true
    const incomingCompletionsRaw = Array.isArray(body?.completed_slots) ? body.completed_slots : [];
    const incomingCompletions: Completion[] = incomingCompletionsRaw
      .map((c: any): Completion | null => {
        if (!c || typeof c !== "object") return null;
        const slot = SLOT_KEYS.includes(c.slot) ? (c.slot as SlotKey) : null;
        if (!slot) return null;
        return {
          slot,
          tool_used: typeof c.tool_used === "string" ? c.tool_used.slice(0, 40) : "unknown",
          completed_at: typeof c.completed_at === "string" ? c.completed_at : new Date().toISOString(),
          note: typeof c.note === "string" ? c.note.slice(0, 200) : undefined,
        };
      })
      .filter((c: Completion | null): c is Completion => !!c);
    const today = localDateFromBody(body);

    const admin = createClient(SUPABASE_URL, SERVICE);

    const { data: profile } = await admin
      .from("profiles")
      .select("nickname,life_experiences,custom_focus_areas,focus_areas_updated_at,onboarding_goals")
      .eq("id", user.id)
      .maybeSingle();

    const focusUpdatedAt = profile?.focus_areas_updated_at ? new Date(profile.focus_areas_updated_at).getTime() : 0;

    const { data: existing } = await admin
      .from("daily_focus")
      .select("*")
      .eq("user_id", user.id)
      .eq("focus_date", today)
      .maybeSingle();

    const cachedAt = existing?.created_at ? new Date(existing.created_at).getTime() : 0;
    const focusAreasChangedToday = focusUpdatedAt > cachedAt;

    // Pull the most recent check-in in the last 24h. This becomes the "refiner"
    // signal — it sharpens tone, language, and steps but never overrides the
    // life_context anchor.
    const since24 = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: recentCheckin } = await admin
      .from("check_ins")
      .select("created_at,mood_int,stress_int,feeling_tags,mood_words,mood_word_custom,body_zones,opening_answer,one_sentence,time_band,reflection,free_text")
      .eq("user_id", user.id)
      .gte("created_at", since24)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const recentCheckinAt = recentCheckin?.created_at ? new Date(recentCheckin.created_at).getTime() : 0;
    // If a check-in landed after the cached focus was generated, regenerate so
    // the steps reflect the latest signal. The theme + opening line are
    // preserved when preserve_header is true (the card header doesn't flicker).
    const checkinChanged = recentCheckinAt > 0 && recentCheckinAt > cachedAt;

    // ── Merge completions (existing row + incoming from client) ────────
    const existingCompletionsRaw = Array.isArray((existing as any)?.completions)
      ? ((existing as any).completions as any[])
      : [];
    const completionsMap = new Map<SlotKey, Completion>();
    for (const c of existingCompletionsRaw) {
      if (c && SLOT_KEYS.includes(c.slot)) {
        completionsMap.set(c.slot, {
          slot: c.slot,
          tool_used: String(c.tool_used ?? "unknown").slice(0, 40),
          completed_at: String(c.completed_at ?? new Date().toISOString()),
          note: typeof c.note === "string" ? c.note.slice(0, 200) : undefined,
        });
      }
    }
    for (const c of incomingCompletions) completionsMap.set(c.slot, c);
    const mergedCompletions: Completion[] = SLOT_KEYS
      .map((k) => completionsMap.get(k))
      .filter((c): c is Completion => !!c);
    const hasNewCompletions = incomingCompletions.length > 0;
    const allSlotsDone = mergedCompletions.length === 3;

    // Per-calendar-day cache. Regenerate when forced, when focus areas changed
    // after caching, or when a new check-in landed since we last generated.
    // Also regenerate when the client just marked a slot complete (so the
    // remaining slots can adapt) — unless every slot is already done.
    const shouldRegenerate =
      force || focusAreasChangedToday || checkinChanged || (hasNewCompletions && !allSlotsDone);

    if (existing && existing.steps && !shouldRegenerate) {
      // Nothing to regenerate. Still persist merged completions if they changed.
      if (hasNewCompletions) {
        const { data: updated } = await admin
          .from("daily_focus")
          .update({ completions: mergedCompletions as any })
          .eq("id", (existing as any).id)
          .select("*")
          .single();
        return new Response(JSON.stringify({ focus: updated ?? existing }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ focus: existing }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }


    // Last 7 days of focuses for anti-repetition + cross-day continuity.
    const { data: history } = await admin
      .from("daily_focus")
      .select("focus_date,theme,opening_line,steps,completions")
      .eq("user_id", user.id)
      .neq("focus_date", today)
      .order("focus_date", { ascending: false })
      .limit(7);

    const recentFocuses = (history ?? []).map((h: any) => ({
      date: h.focus_date,
      theme: h.theme ?? "",
      opening_line: h.opening_line ?? "",
      step_tools: Array.isArray(h.steps) ? h.steps.map((s: any) => s?.tool ?? "none") : [],
      step_instructions: Array.isArray(h.steps) ? h.steps.map((s: any) => s?.instruction ?? "") : [],
      completed_slots: Array.isArray(h.completions) ? h.completions.map((c: any) => c?.slot).filter(Boolean) : [],
    }));

    // Tone signal — last 14 days check-ins (small footprint, just for mood/stress trend).
    const since14 = new Date(Date.now() - 14 * 86400000).toISOString();
    const { data: ciData } = await admin
      .from("check_ins")
      .select("mood_int,stress_int,feeling_tags,created_at")
      .eq("user_id", user.id)
      .gte("created_at", since14)
      .order("created_at", { ascending: false })
      .limit(40);
    const ci = ciData ?? [];

    // Flatten life experiences into a string list.
    const lifeExperiences: string[] = [];
    const le = profile?.life_experiences;
    if (Array.isArray(le)) {
      for (const g of le) {
        if (typeof g === "string") lifeExperiences.push(g);
        else if (g && typeof g === "object") {
          if (Array.isArray((g as any).items)) {
            for (const it of (g as any).items) {
              if (typeof it === "string") lifeExperiences.push(it);
              else if (it && typeof it === "object" && typeof (it as any).id === "string") {
                lifeExperiences.push((it as any).id);
              }
            }
          }
          if (typeof (g as any).id === "string") lifeExperiences.push((g as any).id);
        }
      }
    }
    const onboardingGoals = Array.isArray(profile?.onboarding_goals)
      ? (profile!.onboarding_goals as any[]).flatMap((g: any) => {
          if (typeof g === "string") return [g];
          if (g?.id) return [String(g.id)];
          return [];
        })
      : [];
    const customAreas = (profile?.custom_focus_areas as string[] | null) ?? [];
    const focusAreas = [...new Set([...lifeExperiences, ...onboardingGoals])];

    const last7 = ci.filter((c: any) => new Date(c.created_at).getTime() >= Date.now() - 7 * 86400000);
    const moodVals = last7.map((c: any) => c.mood_int).filter((n: any) => typeof n === "number") as number[];
    const stressVals = last7.map((c: any) => c.stress_int).filter((n: any) => typeof n === "number") as number[];
    const avgMood = moodVals.length ? Math.round((moodVals.reduce((a, b) => a + b, 0) / moodVals.length) * 10) / 10 : null;
    const avgStress = stressVals.length ? Math.round((stressVals.reduce((a, b) => a + b, 0) / stressVals.length) * 10) / 10 : null;

    const tagFreq = new Map<string, number>();
    for (const c of last7) {
      for (const t of c.feeling_tags || []) tagFreq.set(String(t).toLowerCase(), (tagFreq.get(String(t).toLowerCase()) || 0) + 1);
    }
    const topTags = [...tagFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k);

    // ── Thera Memory + Intelligence Profile ─────────────────────────────
    const { data: memoryFactsRaw } = await admin
      .from("user_memory_facts")
      .select("kind,scope,subject,detail,certainty,importance,mention_count,last_seen_at,user_pinned")
      .eq("user_id", user.id)
      .eq("user_forgotten", false)
      .order("user_pinned", { ascending: false })
      .order("importance", { ascending: false })
      .order("last_seen_at", { ascending: false })
      .limit(30);
    const memoryFacts = (memoryFactsRaw ?? []).map((f: any) => ({
      kind: f.kind,
      scope: f.scope,
      subject: f.subject,
      detail: f.detail,
      certainty: f.certainty,
      importance: f.importance,
      mention_count: f.mention_count,
      pinned: !!f.user_pinned,
    }));

    const { data: intelligence } = await admin
      .from("user_intelligence_profile")
      .select("mood_trend_14d,stress_trend_14d,sleep_trend_14d,anxiety_triggers,frequent_people,top_worries,recent_wins,preferred_coping,energy_pattern,struggle_windows,thrives_when,drains_when,signal_count")
      .eq("user_id", user.id)
      .maybeSingle();


    let focus: FocusShape | null = null;

    const hasEnoughHistory = recentFocuses.length >= 3;
    const diversityRule = hasEnoughHistory
      ? `STRICT DIVERSITY RULES. break ANY of these and you have failed:
- Pick a primary theme NOT used in the last 3 days. Avoid these themes verbatim or in paraphrase: ${recentFocuses.slice(0, 3).map((r) => `"${r.theme}"`).join(", ")}.
- Do NOT use the same trio of step tools as yesterday (yesterday was: ${JSON.stringify(recentFocuses[0]?.step_tools ?? [])}).
- Do NOT echo any opening line from the last 3 days. Avoid these openings verbatim or in paraphrase: ${recentFocuses.slice(0, 3).map((r) => `"${r.opening_line}"`).join(", ")}.
- Do NOT repeat any specific instruction from the last 7 days. Avoid: ${recentFocuses.flatMap((r) => r.step_instructions).filter(Boolean).slice(0, 15).map((i) => `"${i}"`).join(", ")}.`
      : "DIVERSITY RULES: skipped (new user, fewer than 3 days of history).";

    if (LOVABLE_API_KEY) {
      const system = `You are the daily focus engine of Theralink, a clinical mental-health companion app. Each calendar day you generate ONE focus for the user. It must feel personal to what they are carrying.

CORE CONTRACT:
- The user opens the app and the focus tells them EXACTLY what to do. never asks them to choose.
- Three steps: one for "Right now", one for "Later today", one for "Tonight".
- Every step is a direct, gentle imperative. SHORT. SPECIFIC. DOABLE.
- NEVER write "you might want to", "consider", "could try", "or you could", "perhaps", "maybe". No suggestion language.
- NEVER offer alternatives within a step. One action per step.

ANCHORING CONTRACT (the most important rule):
- The focus MUST stay grounded in the user's focus_areas + custom_focus_areas + onboarding_goals. This is the ANCHOR.
- The theme, opening_line, and at least the FIRST step must clearly reflect what the user is carrying.
- A user with grief in their focus areas must never receive a focus about work stress.
- A user with burnout must never receive steps designed for someone with high energy.

RECENT CHECK-IN REFINER (use only if recent_checkin is present):
- recent_checkin is the user's most recent daily check-in within the last 24 hours.
- Use it to SHARPEN tone, language, and the specifics of the three steps. never to replace the anchor.
- If the check-in says they felt lighter today, acknowledge it gently ("today felt a little different. stay with that") while keeping the anchor theme.
- If the check-in shows fresh anxiety/worry, sharpen the steps toward that specific anxiety while staying anchored.
- If the check-in shows exhaustion or no sleep, shift step modality toward rest and body-based tools, not thinking exercises.
- If recent_checkin.body_zones has values, let at least one step address that body area (e.g. chest → breath, stomach → slow walk, shoulders → soft stretch).
- If recent_checkin.mood_words contains "heavy"/"raw"/"anxious"/"restless", soften the tone and slow the pace.
- If no recent_checkin, behave normally from focus areas alone.

THERA MEMORY (use only if memory_facts is non-empty):
- memory_facts are atomic things Thera has learned about this user over time: people, places, recurring triggers, helpful coping moves, stable traits, ongoing situations.
- When a fact is highly relevant to today's anchor (e.g. a frequent person tied to today's worry, a coping move that has helped before), reference it BY MEANING. never quote raw subject text verbatim. e.g. if a fact says subject "mum" detail "tension after calls", you might write "Calls with family have been weighing. keep tonight light."
- Prefer pinned facts and facts with high importance + recent last_seen_at.
- If preferred_coping in the intelligence profile lists something (e.g. "breath", "walking"), bias one of the three steps toward it.
- If frequent_people or anxiety_triggers in intelligence_profile align with the anchor, you may gently acknowledge the pattern. never accuse, never diagnose.
- NEVER list facts back to the user. NEVER write "I remember that…" or "You told me…". Use the memory silently to make the focus feel personal.



OPENING LINE RULES. these are strict:
- Address the user in second person ("you", "your"). Never use first-person ("I", "I'm", "I am").
- NEVER quote, paraphrase, or paste the user's custom_focus_areas text verbatim into the sentence. Use its MEANING, not its words. If their custom text is "i am very stressed and scared", write something like "Stress and fear have been close this week.". never "Because i am very stressed and scared has been with you".
- NEVER use the templates "has been with you", "has been part of your", or any "Because <noun phrase> has been..." construction.
- Must start with a capital letter and read as ONE clean English sentence under 22 words.

${diversityRule}

TOOLS available. set step.tool to whichever matches the instruction. The instruction MUST match its tool. NEVER route to a library or selector page; always pick a concrete tool:
- "breathe" → for any breath instruction (inhale/exhale/box breathing/slow breaths). Route: /emergency-calm?start=breathing
- "ground" → for 5-4-3-2-1 / senses / sensory grounding / body scan. Route: /emergency-calm?start=grounding
- "moment" → only when neither breathe nor ground fits but a quick somatic reset does. Route: /emergency-calm?start=grounding
- "journal" → only when the instruction asks the user to WRITE something. Route: /journal/new
- "reflect" → guided AI reflection. Route: /reflect
- "thera_ai" → talk it through with the AI companion. Route: /thera
- "ritual" → for the Tonight step when wind-down fits. Route: /ritual/evening
- "none" → pure offline instruction with no app destination (e.g. "step outside for two minutes").
NEVER pair a breath instruction with "ground". NEVER pair a writing instruction with "ground" or "breathe". NEVER use any route not listed above.

STEP COPY EXAMPLES (style only, do not reuse verbatim):
- "Write down the one thing sitting heaviest right now. Don't explain it. Just name it."
- "Take four slow breaths before you open anything else today."
- "Put your phone down at 9pm tonight. Just for an hour."
- "Walk outside for two minutes. Don't bring your phone."
- "Tell Thera one sentence about how today landed."

ALREADY DONE TODAY (sequential regeneration):
- The user has already completed some slots today. See "already_done_today" in the context.
- For any completed slot you MUST still return a step object at that position, but you may reuse yesterday's copy verbatim — the client will keep the original completed step and only splice YOUR new steps into the empty slots.
- The remaining (uncompleted) slots MUST clearly follow on from what they just did. If they just did a "breathe" for Right now, don't give them another breath for Later today — pick a different modality that builds on it (e.g. journal, walk, reflect).
- Never repeat the same tool twice across the remaining slots unless there is a strong clinical reason.

CROSS-DAY CONTINUITY:
- See "cross_day_context". If the user did NOT complete yesterday's Tonight step, ONE of today's steps may gently pick up that thread (e.g. "Try the wind-down you didn't get to last night — put your phone down at 9pm.").
- If yesterday's theme is closely related to today's carrying, acknowledge the thread quietly in "continuity_note" (≤ 90 chars, plain English, no dashes). Otherwise leave continuity_note empty.
- Never make the user feel bad for skipping — phrase continuity as an invitation, not a reminder.

OUTPUT. STRICT JSON ONLY, no prose, no markdown:
{
  "theme": "short title in the user's language of carrying (≤8 words)",
  "opening_line": "ONE second-person sentence about what today is for this user (≤22 words)",
  "continuity_note": "optional single line ≤90 chars connecting to yesterday, or empty string",
  "steps": [
    { "when": "Right now",    "instruction": "imperative ≤22 words", "tool": "<one of: moment|journal|reflect|thera_ai|ritual|ground|breathe|none>", "route": "<matching route from list above>" },
    { "when": "Later today", "instruction": "imperative ≤22 words", "tool": "...", "route": "..." },
    { "when": "Tonight",      "instruction": "imperative ≤22 words", "tool": "...", "route": "..." }
  ]
}`;

      // Plain-language summary of what the user is carrying. helps the model
      // pick the *meaning* without echoing raw custom text.
      const carryingSummary = [
        ...focusAreas.map((s) => String(s).replace(/_/g, " ")),
        ...customAreas.map((s) => `custom: ${String(s)}`),
      ].slice(0, 12);

      // ── CROSS-DAY CONTINUITY GRAPH ──────────────────────────────────
      // Small privacy-preserving snapshot: yesterday's steps + which slots
      // the user actually completed, plus the last 3 days of focus themes.
      const yesterday = recentFocuses[0] ?? null;
      const yesterdayIncomplete = yesterday
        ? SLOT_KEYS.filter((k) => !yesterday.completed_slots.includes(k))
        : [];
      const yesterdayTonight = yesterday && Array.isArray((history?.[0] as any)?.steps)
        ? (history![0] as any).steps.find((s: any) => s?.when === "Tonight")
        : null;

      // Last journal snippet (title + first 120 chars) — no bodies indexed.
      const { data: lastJournal } = await admin
        .from("journal_entries" as any)
        .select("title,body,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const carryContext = {
        yesterday_theme: yesterday?.theme ?? null,
        yesterday_completed_slots: yesterday?.completed_slots ?? [],
        yesterday_incomplete_slots: yesterdayIncomplete,
        yesterday_tonight_instruction: yesterdayTonight?.instruction ?? null,
        last_3_days_themes: recentFocuses.slice(0, 3).map((r) => r.theme).filter(Boolean),
        completions_today: mergedCompletions,
        last_journal: lastJournal ? {
          when: (lastJournal as any).created_at,
          title: String((lastJournal as any).title ?? "").slice(0, 80),
          snippet: String((lastJournal as any).body ?? "").slice(0, 120),
        } : null,
      };

      const alreadyDone = mergedCompletions.map((c) => ({
        slot: c.slot,
        tool_used: c.tool_used,
        note: c.note ?? null,
      }));

      const ctx = {
        today,
        nickname: profile?.nickname ?? null,
        focus_areas: focusAreas,
        custom_focus_areas: customAreas,
        carrying_summary: carryingSummary,
        signal: {
          avg_mood_7d: avgMood,
          avg_stress_7d: avgStress,
          top_tags_7d: topTags,
          check_ins_7d_count: last7.length,
        },
        recent_checkin: recentCheckin ? {
          when: recentCheckin.created_at,
          time_band: recentCheckin.time_band ?? null,
          mood_int: recentCheckin.mood_int ?? null,
          stress_int: recentCheckin.stress_int ?? null,
          mood_words: recentCheckin.mood_words ?? [],
          mood_word_custom: recentCheckin.mood_word_custom ?? null,
          body_zones: recentCheckin.body_zones ?? [],
          opening_answer: (recentCheckin.opening_answer ?? "").slice(0, 600),
          one_sentence: (recentCheckin.one_sentence ?? "").slice(0, 240),
          free_text: (recentCheckin.free_text ?? "").slice(0, 600),
          feeling_tags: recentCheckin.feeling_tags ?? [],
        } : null,
        recent_focuses: recentFocuses.slice(0, 3),
        cross_day_context: carryContext,
        already_done_today: alreadyDone,
        memory_facts: memoryFacts.slice(0, 20),
        intelligence_profile: intelligence ?? null,
      };



      const callModel = async (extraInstruction = "") => {
        const userMsg = `${extraInstruction}\n\nClient context:\n${JSON.stringify(ctx, null, 2)}\n\nReturn the JSON now.`;
        const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: system },
              { role: "user", content: userMsg.trim() },
            ],
            response_format: { type: "json_object" },
          }),
        });
        if (!resp.ok) {
          console.error("AI gateway error", resp.status, await resp.text());
          return null;
        }
        const json = await resp.json();
        const raw = json?.choices?.[0]?.message?.content;
        try {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          return validateFocus(parsed, customAreas);
        } catch {
          return null;
        }
      };

      focus = await callModel();

      // Opening-line safety net — if the model produced a banned opening,
      // retry once with explicit correction.
      if (!focus) {
        const retry = await callModel("Your previous draft was rejected because the opening_line was malformed (echoed the user's raw custom text, used first-person, or used a banned 'has been with you' template). Rewrite cleanly in second person without quoting their words.");
        if (retry) focus = retry;
      }

      // Diversity safety net — if model violated rules, retry once stricter.
      if (focus && hasEnoughHistory) {
        const recentThemes = recentFocuses.slice(0, 3).map((r) => r.theme.toLowerCase());
        const yesterdayTools = JSON.stringify(recentFocuses[0]?.step_tools ?? []);
        const violates =
          recentThemes.includes(focus.theme.toLowerCase()) ||
          JSON.stringify(focus.steps.map((s) => s.tool)) === yesterdayTools;
        if (violates) {
          const retry = await callModel("Your previous draft repeated a theme or step-tool set from the last 3 days. Try again with a clearly different theme and a different mix of tools, still anchored to the same life_context.");
          if (retry) focus = retry;
        }
      }
    }


    if (!focus) focus = buildFallback(focusAreas, customAreas);

    // preserve_header keeps yesterday's-just-set theme + opening_line when
    // we're only re-running because of a fresh check-in within the same day.
    const effectiveTheme = (preserveHeader && existing?.theme) ? existing.theme : focus.theme;
    const effectiveOpening = (preserveHeader && existing?.opening_line) ? existing.opening_line : focus.opening_line;

    // ── Merge steps: preserve completed slots' original copy ────────────
    const existingStepsArr: Step[] = Array.isArray((existing as any)?.steps)
      ? ((existing as any).steps as Step[])
      : [];
    const completedSlotSet = new Set(mergedCompletions.map((c) => c.slot));
    const mergedSteps: Step[] = WHEN_VALUES.map((when, i) => {
      const slot = WHEN_TO_SLOT[when];
      if (preserveCompleted && completedSlotSet.has(slot) && existingStepsArr[i]?.instruction) {
        return existingStepsArr[i];
      }
      return focus!.steps[i];
    });

    // Rebuild carry_context for storage (mirrors what we sent the model),
    // scoped tighter for privacy: no journal snippet stored server-side.
    const yesterdayForStorage = recentFocuses[0] ?? null;
    const storedCarryContext = {
      yesterday_theme: yesterdayForStorage?.theme ?? null,
      yesterday_completed_slots: yesterdayForStorage?.completed_slots ?? [],
      last_3_days_themes: recentFocuses.slice(0, 3).map((r) => r.theme).filter(Boolean),
      continuity_note: focus.continuity_note ?? null,
    };

    const insertPayload = {
      user_id: user.id,
      focus_date: today,
      theme: effectiveTheme,
      opening_line: effectiveOpening,
      steps: mergedSteps as any,
      completions: mergedCompletions as any,
      carry_context: storedCarryContext as any,
      // Legacy columns — keep populated so anything still reading them works.
      anchor: effectiveOpening,
      extension: mergedSteps[0]?.instruction ?? "",
      title: effectiveTheme,
      prompt: mergedSteps[0]?.instruction ?? "",
      cta_label: mergedSteps[0]?.instruction ? "Start now" : "",
      cta_route: mergedSteps[0]?.route ?? "none",
      category: "self_compassion",
      source: LOVABLE_API_KEY ? "ai_v3" : "fallback",
    };

    let saved: any = null;
    if (existing) {
      const { data, error } = await admin
        .from("daily_focus")
        .update(insertPayload)
        .eq("id", existing.id)
        .select("*")
        .single();
      if (error) throw error;
      saved = data;
    } else {
      const { data, error } = await admin
        .from("daily_focus")
        .insert(insertPayload)
        .select("*")
        .single();
      if (error) {
        // Race: a row was inserted between our SELECT and INSERT — fetch & return.
        const { data: again } = await admin
          .from("daily_focus")
          .select("*")
          .eq("user_id", user.id)
          .eq("focus_date", today)
          .maybeSingle();
        if (again) saved = again;
        else throw error;
      } else {
        saved = data;
      }
    }

    return new Response(JSON.stringify({ focus: saved }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("generate-todays-focus error", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
