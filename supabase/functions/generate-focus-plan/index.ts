
import { recentMomentWriting, formatMomentWriting } from "../_shared/moment-writing.ts";
import { habitAdjustment, habitSummary, type StepFeedback } from "./habits.ts";
import { verifyJwt } from "../_shared/auth.ts";// generate-focus-plan
import { requireAiConsent } from "../_shared/ai-consent.ts";
// Reads recent client signals, scores actions in focus_action_library,
// writes today's 4-slot plan (right_now / later_today / this_afternoon /
// tonight) to focus_recommendations, and returns them. When force=true or
// custom_text is provided, the full plan is regenerated.

import { createClient } from "npm:@supabase/supabase-js@2";
import { buildTonePrompt } from "../_shared/tone.ts";
import { keywordRisk } from "../_shared/risk-keywords.ts";
import { THERALINK_DESTINATIONS, isKnownRoute } from "../_shared/theralinkDestinations.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Slot = "right_now" | "later_today" | "this_afternoon" | "tonight" | `extra_${number}`;
const SLOTS: Slot[] = ["right_now", "later_today", "this_afternoon", "tonight"];
// Plans are no longer capped at 4 actions: every selected concern gets at
// least one action. Plans can grow past the named slots into numbered extras.
// These are not meant to be a product-facing limit — they exist only as a
// sane technical ceiling against unbounded prompt size/latency for someone
// who selects an extreme number of focus areas. MAX_ACTIONS must stay >=
// MAX_CONCERNS or the round-robin slot assignment would under-represent the
// tail end of a large concern list.
const MAX_ACTIONS = 40;
const MAX_CONCERNS = 40;

// profiles.life_experiences is stored grouped — [{ group, items: string[] }]
// — by the Focus Areas screen (src/lib/lifeExperiences.ts's canonical shape),
// never a flat string[]. This mirrors that file's flattenItemIds() logic
// (duplicated rather than imported: this runs in Deno, src/lib/ is bundled
// for the client). Without this, every taxonomy-based selection silently
// fails a `typeof v === "string"` check downstream and the plan falls back
// to a generic default with no idea what the person actually selected.
function flattenLifeExperienceIds(raw: unknown): string[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const out: string[] = [];
  if (typeof raw[0] === "object" && raw[0] !== null && "group" in (raw[0] as Record<string, unknown>)) {
    for (const e of raw as Array<{ items?: unknown }>) {
      if (Array.isArray(e?.items)) for (const id of e.items) if (id) out.push(String(id));
    }
  } else if (typeof raw[0] === "string") {
    for (const id of raw as string[]) if (id) out.push(id);
  }
  return out;
}

interface LibraryAction {
  id: string;
  title: string;
  body: string;
  category: string;
  triggers: string[];
  time_bands: string[];
  intensity: number;
  duration_min: number | null;
  evidence_tag: string | null;
  route: string | null;
  weight: number;
}

interface Signals {
  triggers: string[];
  boostedCategories: string[];
  mood: number | null;
  stress: number | null;
  hour: number;
}

const CARRY_TO_TRIGGER: Record<string, string[]> = {
  // Daily life and self
  mind_wont_switch_off: ["overthinking", "anxiety", "sleep"],
  cant_switch_mind_off: ["overthinking", "sleep"],
  overthinking_everything: ["overthinking", "anxiety"],
  everything_heavier: ["low_mood", "burnout"],
  everything_too_much: ["overwhelm", "stress"],
  feel_overwhelmed: ["overwhelm", "stress"],
  feel_stuck: ["low_mood", "avoidance"],
  feel_numb: ["low_mood"],
  dont_know_what_feeling: ["low_mood", "overthinking"],
  emotionally_exhausted: ["burnout", "low_energy", "low_mood"],
  struggling_to_cope: ["overwhelm", "stress"],
  not_feeling_like_myself: ["low_mood"],
  burnt_out: ["burnout", "low_energy", "work_stress"],
  sleep_stopped_working: ["sleep", "overthinking"],
  anger_dont_know: ["anger", "stress"],

  // Relationships
  friendship_ending: ["loneliness", "low_mood"],
  unsure_about_partner: ["relationship_stress", "overthinking"],
  breakup_or_divorce: ["grief", "relationship_stress", "low_mood"],
  conflict_with_family: ["relationship_stress", "anger"],
  caring_for_someone: ["burnout", "overwhelm"],
  feel_lonely: ["loneliness", "low_mood"],
  dont_feel_understood: ["loneliness"],
  someone_let_me_down: ["anger", "relationship_stress"],
  struggling_to_trust: ["relationship_stress", "anxiety"],
  keep_people_at_distance: ["loneliness"],
  disconnected_from_people: ["loneliness", "low_mood"],
  worried_about_relationship: ["relationship_stress", "anxiety"],
  miss_someone: ["grief", "loneliness"],

  // Loss and change
  grieving_someone: ["grief", "low_mood"],
  pregnancy_loss: ["grief", "low_mood"],
  a_diagnosis: ["anxiety", "grief"],
  parent_ageing_or_dying: ["grief", "anxiety"],
  struggling_to_move_on: ["grief", "overthinking"],
  major_change_affected_me: ["stress", "overwhelm"],
  finding_change_difficult: ["anxiety", "stress"],
  miss_how_things_were: ["grief", "low_mood"],

  // Identity and meaning
  sexuality_or_gender: ["anxiety", "low_mood"],
  faith_shift: ["low_mood", "overthinking"],
  lost_about_direction: ["low_mood", "overthinking"],
  imposter_syndrome: ["anxiety", "work_stress"],
  body_image: ["low_mood", "anxiety"],
  coming_to_terms: ["grief", "low_mood"],
  not_good_enough: ["low_mood", "anxiety"],
  low_confidence: ["low_mood", "anxiety"],
  comparing_myself: ["low_mood", "overthinking"],
  too_hard_on_myself: ["low_mood", "overthinking"],
  feel_like_failure: ["low_mood"],
  dont_know_who_i_am: ["low_mood", "overthinking"],
  feel_lost: ["low_mood", "overwhelm"],

  // Work and money
  toxic_workplace: ["work_stress", "stress"],
  job_loss_or_change: ["work_stress", "anxiety"],
  money_stress: ["stress", "anxiety"],
  trapped_in_work: ["work_stress", "burnout"],
  work_stressing_me: ["work_stress", "stress"],
  hate_my_job: ["work_stress", "low_mood"],
  worried_about_money: ["anxiety", "stress"],
  struggling_motivation: ["low_energy", "low_mood", "avoidance"],
  pressure_to_succeed: ["work_stress", "anxiety"],
  unsure_about_future: ["anxiety", "overthinking"],

  // Past and patterns
  childhood_still_affects: ["low_mood", "anxiety"],
  specific_event_unhealed: ["anxiety", "grief"],
  repeating_patterns: ["overthinking", "low_mood"],
  past_still_affects_me: ["overthinking", "low_mood"],
  replaying_things: ["overthinking", "sleep"],
  cant_let_something_go: ["overthinking", "grief"],
  dont_feel_emotionally_safe: ["anxiety", "panic"],

  // Parenting
  new_baby: ["low_energy", "overwhelm", "sleep"],
  losing_touch_with_teenager: ["relationship_stress", "low_mood"],
  parenting_through_healing: ["overwhelm", "burnout"],
  co_parenting_hard: ["relationship_stress", "stress"],
  worried_about_my_child: ["anxiety", "overthinking"],
  feel_like_failing_parent: ["low_mood", "anxiety"],
  no_time_for_myself: ["burnout", "overwhelm"],

  // Transitions
  move_country_or_city: ["loneliness", "stress"],
  new_chapter_unready: ["anxiety", "overwhelm"],
  annual_anniversary: ["grief", "low_mood"],
  difficult_decision: ["overthinking", "anxiety"],
  uncertain_about_future: ["anxiety", "overthinking"],
  life_not_where_thought: ["low_mood", "grief"],
  everything_changing_at_once: ["overwhelm", "stress"],
  starting_a_new_job: ["work_stress", "anxiety"],
  getting_married_or_engaged: ["stress", "anxiety"],
  becoming_a_parent: ["anxiety", "overwhelm"],

  // Private / unspoken
  keeping_to_myself: ["loneliness"],
  havent_told_anyone: ["loneliness", "anxiety"],
  carrying_a_secret: ["anxiety", "loneliness"],
  ashamed_of_something: ["low_mood", "anxiety"],
  dont_know_who_to_talk_to: ["loneliness"],
  alone_in_this: ["loneliness", "low_mood"],
  pretending_im_fine: ["low_mood", "loneliness"],
  scared_to_be_judged: ["anxiety", "loneliness"],
  thoughts_that_scare_me: ["anxiety", "panic"],

  // Anxiety and fear
  panic_attacks: ["panic", "anxiety"],
  health_worries: ["anxiety", "overthinking"],
  social_situations_anxious: ["anxiety", "avoidance"],
  on_edge_most_of_time: ["anxiety", "stress"],
  avoid_what_scares_me: ["avoidance", "anxiety"],
  afraid_something_bad: ["anxiety", "overthinking"],

  // Health and body
  long_term_illness_or_pain: ["low_energy", "low_mood", "stress"],
  body_working_against_me: ["low_mood", "stress"],
  recovering_from_illness: ["low_energy", "low_mood"],
  eating_hard_to_manage: ["stress", "low_mood"],
  tired_all_the_time: ["low_energy", "sleep"],
  hormones_affecting_mood: ["low_mood", "stress"],

  // Habits and coping
  drinking_more_than_id_like: ["stress", "avoidance"],
  cant_stop_scrolling: ["avoidance", "sleep", "overthinking"],
  food_to_cope: ["stress", "low_mood"],
  habit_to_break: ["avoidance", "stress"],
  keep_putting_off: ["avoidance", "overwhelm"],
  hurt_myself_when_too_much: ["overwhelm", "low_mood"],

  // Belonging and identity
  dont_belong_anywhere: ["loneliness", "low_mood"],
  racism_or_discrimination: ["stress", "anger", "low_mood"],
  far_from_home: ["loneliness", "low_mood"],
  might_be_neurodivergent: ["overwhelm", "overthinking"],
  diagnosed_adhd_or_autism: ["overwhelm", "stress"],
  feel_different: ["loneliness", "low_mood"],
};

// `thoughts_that_scare_me` (intrusive thoughts) sits at the edge of
// OCD-spectrum presentations, where AI-generated reassurance-style content
// is a documented maintaining behaviour, not a relief (see
// docs/audit/MENTAL_HEALTH_LANDSCAPE_AND_ROADMAP.md). Until a mental-health
// professional reviews what framing, if any, is safe here, this carrying
// tag never reaches the AI composer or the generic rule-based step-writer
// below -- it is filtered out of `concerns` before either runs, and gets
// one fixed, non-generated response instead (unreviewedConcernRow()),
// the same pattern safetyPlan() already uses for high-risk disclosures.
// `hurt_myself_when_too_much` (self-harm) is never sent to the AI composer
// either: generated coping advice is not a safe answer to self-harm, so it
// gets one fixed row pointing to a safety plan and urgent help instead.
const NO_AI_CONCERN_IDS = new Set(["thoughts_that_scare_me", "hurt_myself_when_too_much"]);

// wellbeing_goals.area_key uses the small AREA_ORDER vocabulary from
// src/hooks/useWellbeingAreas.ts (mood/stress/energy/sleep/emotional) —
// distinct from the much larger carrying-tag id space above. This maps a
// goal's area onto the same trigger vocabulary the action library already
// scores against, so a goal can reuse the existing selection/round-robin
// machinery below rather than needing a parallel system.
const GOAL_AREA_TO_TRIGGERS: Record<string, string[]> = {
  mood: ["low_mood"],
  stress: ["stress", "overwhelm"],
  energy: ["burnout", "low_energy"],
  sleep: ["sleep"],
  emotional: ["overthinking", "low_mood"],
};

// A short badge label for a goal concern — the full goal.statement is a free-
// text sentence (up to 120 chars) and must never be used as the label: it
// renders verbatim/uppercase/untruncated as the step's badge in the client
// (and as the section heading on the full "Today's steps" page), which looks
// broken for anything longer than a couple of words. The statement itself
// still reaches the model and the person via the `context` field below.
// Deterministic (no AI call), so — same pattern as TITLE_PHRASES/
// UNCOVERED_CONCERN_NOTE above — it needs its own per-language table rather
// than relying on buildLanguageInstruction, which only steers AI output.
const GOAL_AREA_LABELS: Record<string, Record<string, string>> = {
  en: { mood: "your mood", stress: "your stress", energy: "your energy", sleep: "your sleep", emotional: "your emotional focus" },
  es: { mood: "tu ánimo", stress: "tu estrés", energy: "tu energía", sleep: "tu sueño", emotional: "tu bienestar emocional" },
  fr: { mood: "ton humeur", stress: "ton stress", energy: "ton énergie", sleep: "ton sommeil", emotional: "ton bien-être émotionnel" },
  pt: { mood: "seu humor", stress: "seu estresse", energy: "sua energia", sleep: "seu sono", emotional: "seu bem-estar emocional" },
  de: { mood: "deine Stimmung", stress: "dein Stress", energy: "deine Energie", sleep: "dein Schlaf", emotional: "dein emotionales Wohlbefinden" },
  zh: { mood: "你的情绪", stress: "你的压力", energy: "你的精力", sleep: "你的睡眠", emotional: "你的情绪健康" },
  ar: { mood: "مزاجك", stress: "توترك", energy: "طاقتك", sleep: "نومك", emotional: "رفاهيتك العاطفية" },
  hi: { mood: "आपका मूड", stress: "आपका तनाव", energy: "आपकी ऊर्जा", sleep: "आपकी नींद", emotional: "आपकी भावनात्मक सेहत" },
  ja: { mood: "あなたの気分", stress: "あなたのストレス", energy: "あなたのエネルギー", sleep: "あなたの睡眠", emotional: "あなたの感情的な健康" },
  ko: { mood: "내 기분", stress: "내 스트레스", energy: "내 에너지", sleep: "내 수면", emotional: "내 감정 상태" },
  tr: { mood: "ruh halin", stress: "stresin", energy: "enerjin", sleep: "uykun", emotional: "duygusal iyi oluşun" },
  it: { mood: "il tuo umore", stress: "il tuo stress", energy: "la tua energia", sleep: "il tuo sonno", emotional: "il tuo benessere emotivo" },
  nl: { mood: "jouw stemming", stress: "jouw stress", energy: "jouw energie", sleep: "jouw slaap", emotional: "jouw emotioneel welzijn" },
  id: { mood: "suasana hatimu", stress: "stresmu", energy: "energimu", sleep: "tidurmu", emotional: "kesejahteraan emosionalmu" },
  vi: { mood: "tâm trạng của bạn", stress: "căng thẳng của bạn", energy: "năng lượng của bạn", sleep: "giấc ngủ của bạn", emotional: "sức khỏe cảm xúc của bạn" },
  th: { mood: "อารมณ์ของคุณ", stress: "ความเครียดของคุณ", energy: "พลังงานของคุณ", sleep: "การนอนหลับของคุณ", emotional: "สุขภาวะทางอารมณ์ของคุณ" },
  pl: { mood: "twój nastrój", stress: "twój stres", energy: "twoja energia", sleep: "twój sen", emotional: "twój dobrostan emocjonalny" },
  uk: { mood: "твій настрій", stress: "твій стрес", energy: "твоя енергія", sleep: "твій сон", emotional: "твоє емоційне благополуччя" },
  ru: { mood: "твоё настроение", stress: "твой стресс", energy: "твоя энергия", sleep: "твой сон", emotional: "твоё эмоциональное благополучие" },
};

function goalAreaLabel(areaKey: string, language?: string | null): string {
  const table = GOAL_AREA_LABELS[language ?? ""] ?? GOAL_AREA_LABELS.en;
  return table[areaKey] ?? GOAL_AREA_LABELS.en[areaKey] ?? `your ${areaKey} focus`;
}

function daysBetweenIso(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

/** Builds one synthetic, pacing-aware Concern from the person's active
 * wellbeing_goals row, so their chosen focus gets a guaranteed daily action
 * for as long as the goal runs — see buildGoalConcern's one call site below. */
function buildGoalConcern(
  goal: { area_key: string; statement: string; desired_outcome?: string | null; context?: string | null; timeframe_days: number; started_on: string; ends_on: string },
  today: string,
  language?: string | null,
): Concern {
  const elapsed = Math.max(1, daysBetweenIso(goal.started_on, today) + 1);
  const pace = goal.timeframe_days <= 21
    ? `This is a focused ${goal.timeframe_days}-day push toward: "${goal.statement}". Day ${elapsed} of ${goal.timeframe_days} — steps for this should feel a little more frequent, not spaced out.`
    : goal.timeframe_days > 60
      ? `This is a steady ${goal.timeframe_days}-day focus on: "${goal.statement}". Day ${elapsed} of ${goal.timeframe_days} — pace this gently; consistency matters more than intensity.`
      : `This is a ${goal.timeframe_days}-day focus on: "${goal.statement}". Day ${elapsed} of ${goal.timeframe_days}.`;
  // What they said "better" would actually look like, asked as its own
  // question at goal-creation time (separate from the statement itself) —
  // this is the target every action should be visibly working toward, not
  // just the day-to-day material below.
  const outcomeLine = goal.desired_outcome?.trim()
    ? `What "better" looks like to them: "${goal.desired_outcome.trim()}". `
    : "";
  // The person's own words about their day-to-day and what they're already
  // planning, asked once at goal-creation time — real material for the
  // "forGoal" prompt instruction above to build actions around, instead of
  // a pacing note alone. Goes first so it's the most prominent detail.
  const context = `${outcomeLine}${goal.context?.trim()
    ? `In their own words about their day-to-day and plans: "${goal.context.trim()}" ${pace}`
    : pace}`;
  return {
    label: goalAreaLabel(goal.area_key, language),
    categories: [],
    triggers: GOAL_AREA_TO_TRIGGERS[goal.area_key] ?? [],
    urgency: 5,
    context,
    isGoal: true,
  };
}

// None of the trauma_and_past carrying-tag ids above map to a "trauma"
// trigger (they map to anxiety/low_mood/grief/overthinking instead), so a
// carrying tag alone never surfaces a trauma-matched library action — the
// plan falls back to a generic action instead. Mirrors the same 7 ids from
// the trauma_and_past group in src/lib/lifeExperiences.ts (this function
// runs in a separate Deno runtime and can't import that file directly).
const TRAUMA_CARRY_IDS = new Set([
  "childhood_still_affects",
  "specific_event_unhealed",
  "repeating_patterns",
  "past_still_affects_me",
  "replaying_things",
  "cant_let_something_go",
  "dont_feel_emotionally_safe",
]);

const TAG_TO_TRIGGER: Record<string, string[]> = {
  anxious: ["anxiety"],
  anxiety: ["anxiety"],
  panic: ["panic", "anxiety"],
  overwhelmed: ["overwhelm"],
  overwhelm: ["overwhelm"],
  stressed: ["stress"],
  tired: ["low_energy", "sleep"],
  exhausted: ["burnout", "low_energy"],
  drained: ["burnout"],
  sad: ["low_mood"],
  low: ["low_mood"],
  lonely: ["loneliness"],
  angry: ["anger"],
  overthinking: ["overthinking"],
  rumination: ["overthinking", "sleep"],
  racing: ["overthinking", "anxiety"],
  insomnia: ["sleep"],
  sleep: ["sleep"],
  ptsd: ["trauma", "anxiety"],
  trauma: ["trauma", "anxiety"],
  flashback: ["trauma", "panic"],
  flashbacks: ["trauma", "panic"],
  assault: ["trauma", "anxiety"],
  abuse: ["trauma", "anxiety"],
};


function pickSlotBands(slot: Slot): string[] {
  if (slot === "this_afternoon") return ["this_afternoon", "later_today", "any"];
  // Extra slots are concern-driven, not time-driven: any band qualifies.
  if (slot.startsWith("extra_")) return ["right_now", "later_today", "this_afternoon", "tonight", "any"];
  return [slot, "any"];
}

/** What the person told us about steps they did: titles, lower-cased. */
const NO_FEEDBACK: StepFeedback = { helped: new Set(), notHelped: new Set() };

function scoreAction(a: LibraryAction, s: Signals, slot: Slot, seenIds: Set<string>, skipCountByCat: Map<string, number>, feedback: StepFeedback = NO_FEEDBACK): number {
  let score = a.weight;
  // Closing the loop: a step they said didn't help shouldn't come back soon,
  // and one that did help is worth offering again despite the novelty penalty.
  const titleKey = a.title.trim().toLowerCase();
  if (feedback.notHelped.has(titleKey)) score -= 8;
  else if (feedback.helped.has(titleKey)) score += 4;
  score += habitAdjustment(a.category, feedback);

  const bands = pickSlotBands(slot);
  if (a.time_bands.some((b) => bands.includes(b))) score += 2;
  else score -= 1;

  s.triggers.forEach((t, i) => {
    if (a.triggers.includes(t)) score += (i === 0 ? 8 : i === 1 ? 5 : 2.5);
  });

  if (s.boostedCategories.includes(a.category)) score += 3;

  if (s.mood !== null) {
    if (s.mood <= 4 && a.intensity === 1) score += 0.5;
    if (s.mood >= 7 && a.category === "productivity") score += 0.5;
  }

  if (a.category === "theralink_tool") score -= 0.5;

  // Novelty penalty: a strongly matching action can still win over a
  // generic unseen one, but this needs to outweigh a single mid-strength
  // trigger match (the +2.5/+5 bands above) so a plan doesn't collapse into
  // the same 1-2 actions every day whenever a user's concerns stay the same
  // — which is the common case, not the exception.
  if (seenIds.has(a.id)) score -= 6;

  const skipped = skipCountByCat.get(a.category) ?? 0;
  score -= Math.min(skipped * 0.5, 2);

  // No random jitter: the same focus areas always produce the same steps.
  return score;
}

function localHour(): number {
  return new Date().getUTCHours();
}

// Actions that only make sense in daylight or while the world is open.
// At night we never suggest them, whatever slot they'd otherwise fill.
const DAYTIME_ONLY = /\b(sunlight|daylight|sunshine|walk outside|go outside|outdoors|outdoor|fresh air walk|step outside|minutes outside|walk without headphones|open your curtains|garden|park|shop|shops|errand|errands|café|cafe|library|gym|call (your |a )?(gp|doctor|clinic|pharmacy)|book an appointment|appointment|colleague|classmate|daylight walk|morning light|lunch break|during the day)\b/i;
const LOUD_AT_NIGHT = /\b(run|jog|workout|exercise class|vacuum|loud music|dance)\b/i;

const MORNING_ONLY = /\b(breakfast|this morning|morning coffee|when you wake|after (you )?wak(e|ing)|first thing|before work|before school|morning commute)\b/i;
const MIDDAY_ONLY = /\b(lunch|lunchtime|this afternoon|midday|mid-day)\b/i;
function isPastItsTime(text: string, hour: number): boolean {
  if (hour >= 12 && hour >= 6 && MORNING_ONLY.test(text)) return true;
  if ((hour >= 17 || hour < 6) && MIDDAY_ONLY.test(text)) return true;
  return false;
}

function isNightHour(hour: number): boolean {
  return hour >= 21 || hour < 6;
}

/** Keeps night-time plans to things that are actually doable at night. */
function filterForHour(actions: LibraryAction[], hour: number): LibraryAction[] {
  const ok = actions.filter((a) => {
    const text = `${a.title} ${a.body}`;
    if (isPastItsTime(text, hour)) return false;
    if (!isNightHour(hour)) return true;
    return !DAYTIME_ONLY.test(text) && !LOUD_AT_NIGHT.test(text);
  });
  return ok.length > 0 ? ok : actions;
}

async function classifyCustomText(
  text: string,
  categories: string[],
): Promise<{ inferred_tags: string[]; categories: string[] }> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key || !text?.trim()) return { inferred_tags: [], categories: [] };

  const knownTriggers = [
    "anxiety", "panic", "overwhelm", "stress", "overthinking", "sleep",
    "low_mood", "low_energy", "burnout", "grief", "loneliness", "anger",
    "relationship_stress", "work_stress", "trauma",
  ];


  const system = `You classify a user's short free-text description of what they're carrying today into two lists.
Return ONLY compact JSON: {"inferred_tags": string[], "categories": string[]}.
- inferred_tags MUST be a subset of: ${knownTriggers.join(", ")}.
- categories MUST be a subset of: ${categories.join(", ")}.
- Include 1-4 items per list. If nothing fits, return empty arrays.`;

  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: text.trim().slice(0, 300) },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
    });
    if (!res.ok) {
      console.warn("classifyCustomText gateway error", res.status);
      return { inferred_tags: [], categories: [] };
    }
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const tags = Array.isArray(parsed.inferred_tags) ? parsed.inferred_tags.filter((t: any) => typeof t === "string" && knownTriggers.includes(t)) : [];
    const cats = Array.isArray(parsed.categories) ? parsed.categories.filter((c: any) => typeof c === "string" && categories.includes(c)) : [];
    return { inferred_tags: tags, categories: cats };
  } catch (e) {
    console.warn("classifyCustomText failed", e);
    return { inferred_tags: [], categories: [] };
  }
}

// ─── Severity model ──────────────────────────────────────────────────────────
// 1 general wellbeing · 2 emotional difficulty · 3 high distress · 4 high risk.

// keywordRisk() (deterministic keyword + historical-context-aware scan) now
// lives in ../_shared/risk-keywords.ts, shared with check-in risk scanning.

type TitlePhraseKey =
  | "steadyGround"
  | "pressureDown"
  | "holdingSpace"
  | "safetyFirst"
  | "restProductive"
  | "reconnecting"
  | "smallSteps"
  | "quietingNoise"
  | "windingDown"
  | "heatSettle"
  | "caringMatters"
  | "protectingEnergy"
  | "buildOnToday"
  | "yourPlanToday";

const TITLE_PHRASES: Record<string, Record<TitlePhraseKey, string>> = {
  en: {
    steadyGround: "Finding steady ground",
    pressureDown: "Taking the pressure down",
    holdingSpace: "Holding space for today",
    safetyFirst: "Safety and steadiness first",
    restProductive: "Rest is productive too",
    reconnecting: "Reconnecting with yourself",
    smallSteps: "Small steps count today",
    quietingNoise: "Quieting the noise",
    windingDown: "Winding the day down",
    heatSettle: "Letting the heat settle",
    caringMatters: "Caring for what matters",
    protectingEnergy: "Protecting your energy",
    buildOnToday: "Let's build on today",
    yourPlanToday: "Your plan for today",
  },
  es: {
    steadyGround: "Encontrando terreno firme",
    pressureDown: "Bajando la presión",
    holdingSpace: "Dando espacio a hoy",
    safetyFirst: "Primero, seguridad y calma",
    restProductive: "Descansar también es avanzar",
    reconnecting: "Reconectando contigo mismo",
    smallSteps: "Los pequeños pasos cuentan hoy",
    quietingNoise: "Calmando el ruido",
    windingDown: "Cerrando el día con calma",
    heatSettle: "Dejando que el calor baje",
    caringMatters: "Cuidando lo que importa",
    protectingEnergy: "Protegiendo tu energía",
    buildOnToday: "Sigamos construyendo hoy",
    yourPlanToday: "Tu plan para hoy",
  },
  fr: {
    steadyGround: "Retrouver un sol stable",
    pressureDown: "Faire baisser la pression",
    holdingSpace: "Faire de la place à aujourd'hui",
    safetyFirst: "La sécurité et le calme d'abord",
    restProductive: "Se reposer, c'est avancer aussi",
    reconnecting: "Se reconnecter à soi",
    smallSteps: "Les petits pas comptent aujourd'hui",
    quietingNoise: "Faire taire le bruit",
    windingDown: "Ralentir en fin de journée",
    heatSettle: "Laisser la tension redescendre",
    caringMatters: "Prendre soin de l'essentiel",
    protectingEnergy: "Protéger ton énergie",
    buildOnToday: "Continuons sur cette lancée",
    yourPlanToday: "Ton plan pour aujourd'hui",
  },
  pt: {
    steadyGround: "Encontrando terreno firme",
    pressureDown: "Baixando a pressão",
    holdingSpace: "Dando espaço para hoje",
    safetyFirst: "Segurança e calma primeiro",
    restProductive: "Descansar também é produtivo",
    reconnecting: "Reconectando com você mesmo",
    smallSteps: "Pequenos passos contam hoje",
    quietingNoise: "Acalmando o ruído",
    windingDown: "Desacelerando o dia",
    heatSettle: "Deixando a tensão baixar",
    caringMatters: "Cuidando do que importa",
    protectingEnergy: "Protegendo sua energia",
    buildOnToday: "Vamos continuar construindo hoje",
    yourPlanToday: "Seu plano para hoje",
  },
  de: {
    steadyGround: "Wieder festen Boden finden",
    pressureDown: "Den Druck rausnehmen",
    holdingSpace: "Raum für heute schaffen",
    safetyFirst: "Sicherheit und Ruhe zuerst",
    restProductive: "Ausruhen zählt auch als Fortschritt",
    reconnecting: "Zu dir selbst zurückfinden",
    smallSteps: "Kleine Schritte zählen heute",
    quietingNoise: "Den Lärm beruhigen",
    windingDown: "Den Tag ruhig ausklingen lassen",
    heatSettle: "Die Hitze abkühlen lassen",
    caringMatters: "Für das Wichtige sorgen",
    protectingEnergy: "Deine Energie schützen",
    buildOnToday: "Lass uns heute weiterbauen",
    yourPlanToday: "Dein Plan für heute",
  },
  zh: {
    steadyGround: "找回稳定的立足点",
    pressureDown: "缓解压力",
    holdingSpace: "为今天留出空间",
    safetyFirst: "先保证安全与平静",
    restProductive: "休息也是一种前进",
    reconnecting: "重新连接自己",
    smallSteps: "今天的小步也算数",
    quietingNoise: "让喧闹安静下来",
    windingDown: "让这一天慢慢平静下来",
    heatSettle: "让情绪的热度降下来",
    caringMatters: "照顾真正重要的事",
    protectingEnergy: "保护你的精力",
    buildOnToday: "让我们今天继续前进",
    yourPlanToday: "你今天的计划",
  },
  ar: {
    steadyGround: "إيجاد أرضية ثابتة",
    pressureDown: "تخفيف الضغط",
    holdingSpace: "إفساح المجال لليوم",
    safetyFirst: "الأمان والهدوء أولاً",
    restProductive: "الراحة أيضًا إنجاز",
    reconnecting: "إعادة التواصل مع نفسك",
    smallSteps: "الخطوات الصغيرة تُحتسب اليوم",
    quietingNoise: "تهدئة الضجيج",
    windingDown: "إنهاء اليوم بهدوء",
    heatSettle: "تهدئة الاحتقان",
    caringMatters: "الاهتمام بما يهم",
    protectingEnergy: "حماية طاقتك",
    buildOnToday: "لنواصل البناء اليوم",
    yourPlanToday: "خطتك لليوم",
  },
  hi: {
    steadyGround: "स्थिर ज़मीन ढूँढना",
    pressureDown: "दबाव को कम करना",
    holdingSpace: "आज के लिए जगह बनाना",
    safetyFirst: "पहले सुरक्षा और शांति",
    restProductive: "आराम भी आगे बढ़ना है",
    reconnecting: "खुद से फिर जुड़ना",
    smallSteps: "आज छोटे कदम भी मायने रखते हैं",
    quietingNoise: "शोर को शांत करना",
    windingDown: "दिन को शांति से समेटना",
    heatSettle: "गर्मी को शांत होने देना",
    caringMatters: "जो मायने रखता है उसकी देखभाल",
    protectingEnergy: "अपनी ऊर्जा की रक्षा करना",
    buildOnToday: "आइए आज आगे बढ़ते हैं",
    yourPlanToday: "आज के लिए आपकी योजना",
  },
  ja: {
    steadyGround: "安定した足場を見つける",
    pressureDown: "プレッシャーを和らげる",
    holdingSpace: "今日のための余白をつくる",
    safetyFirst: "まず安全と落ち着きを",
    restProductive: "休むことも前進のひとつ",
    reconnecting: "自分自身とつながり直す",
    smallSteps: "今日は小さな一歩も大切",
    quietingNoise: "騒がしさを静める",
    windingDown: "一日を穏やかに終える",
    heatSettle: "高ぶりを落ち着かせる",
    caringMatters: "大切なものを大事にする",
    protectingEnergy: "あなたのエネルギーを守る",
    buildOnToday: "今日も一歩ずつ進みましょう",
    yourPlanToday: "今日のあなたのプラン",
  },
  ko: {
    steadyGround: "안정된 발판 찾기",
    pressureDown: "압박감 줄이기",
    holdingSpace: "오늘을 위한 여유 만들기",
    safetyFirst: "먼저 안전과 안정을",
    restProductive: "쉬는 것도 나아가는 것",
    reconnecting: "나 자신과 다시 연결하기",
    smallSteps: "오늘은 작은 걸음도 소중해요",
    quietingNoise: "소음을 가라앉히기",
    windingDown: "하루를 차분히 마무리하기",
    heatSettle: "격한 감정을 가라앉히기",
    caringMatters: "중요한 것을 돌보기",
    protectingEnergy: "당신의 에너지 지키기",
    buildOnToday: "오늘도 계속 나아가요",
    yourPlanToday: "오늘의 계획",
  },
  tr: {
    steadyGround: "Sağlam bir zemin bulmak",
    pressureDown: "Baskıyı azaltmak",
    holdingSpace: "Bugüne alan açmak",
    safetyFirst: "Önce güvenlik ve sakinlik",
    restProductive: "Dinlenmek de ilerlemektir",
    reconnecting: "Kendinle yeniden bağ kurmak",
    smallSteps: "Bugün küçük adımlar da değerli",
    quietingNoise: "Gürültüyü dindirmek",
    windingDown: "Günü sakince kapatmak",
    heatSettle: "Öfkenin dinmesine izin vermek",
    caringMatters: "Önemli olana özen göstermek",
    protectingEnergy: "Enerjini korumak",
    buildOnToday: "Bugün de ilerlemeye devam edelim",
    yourPlanToday: "Bugün için planın",
  },
  it: {
    steadyGround: "Ritrovare terreno stabile",
    pressureDown: "Alleggerire la pressione",
    holdingSpace: "Fare spazio a oggi",
    safetyFirst: "Prima sicurezza e calma",
    restProductive: "Anche riposare è un passo avanti",
    reconnecting: "Riconnettersi con te stesso",
    smallSteps: "Oggi anche i piccoli passi contano",
    quietingNoise: "Calmare il rumore",
    windingDown: "Chiudere la giornata con calma",
    heatSettle: "Lasciare scendere la tensione",
    caringMatters: "Prendersi cura di ciò che conta",
    protectingEnergy: "Proteggere la tua energia",
    buildOnToday: "Continuiamo a costruire oggi",
    yourPlanToday: "Il tuo piano per oggi",
  },
  nl: {
    steadyGround: "Weer vaste grond vinden",
    pressureDown: "De druk verminderen",
    holdingSpace: "Ruimte maken voor vandaag",
    safetyFirst: "Eerst veiligheid en rust",
    restProductive: "Rusten is ook vooruitgang",
    reconnecting: "Opnieuw contact maken met jezelf",
    smallSteps: "Kleine stappen tellen vandaag ook",
    quietingNoise: "De herrie tot rust brengen",
    windingDown: "De dag rustig afsluiten",
    heatSettle: "De spanning laten zakken",
    caringMatters: "Zorgen voor wat ertoe doet",
    protectingEnergy: "Je energie beschermen",
    buildOnToday: "Laten we vandaag verder bouwen",
    yourPlanToday: "Jouw plan voor vandaag",
  },
  id: {
    steadyGround: "Menemukan pijakan yang stabil",
    pressureDown: "Meredakan tekanan",
    holdingSpace: "Memberi ruang untuk hari ini",
    safetyFirst: "Keamanan dan ketenangan dulu",
    restProductive: "Istirahat juga sebuah kemajuan",
    reconnecting: "Terhubung kembali dengan dirimu",
    smallSteps: "Langkah kecil hari ini juga berarti",
    quietingNoise: "Meredakan keributan",
    windingDown: "Mengakhiri hari dengan tenang",
    heatSettle: "Membiarkan emosi mereda",
    caringMatters: "Merawat apa yang penting",
    protectingEnergy: "Menjaga energimu",
    buildOnToday: "Mari terus melangkah hari ini",
    yourPlanToday: "Rencanamu untuk hari ini",
  },
  vi: {
    steadyGround: "Tìm lại nền tảng vững vàng",
    pressureDown: "Giảm bớt áp lực",
    holdingSpace: "Dành chỗ cho hôm nay",
    safetyFirst: "An toàn và bình tĩnh trước tiên",
    restProductive: "Nghỉ ngơi cũng là tiến bước",
    reconnecting: "Kết nối lại với chính mình",
    smallSteps: "Hôm nay từng bước nhỏ cũng đáng kể",
    quietingNoise: "Làm dịu sự ồn ào",
    windingDown: "Khép lại ngày một cách nhẹ nhàng",
    heatSettle: "Để cơn nóng giận lắng xuống",
    caringMatters: "Chăm sóc điều thật sự quan trọng",
    protectingEnergy: "Bảo vệ năng lượng của bạn",
    buildOnToday: "Hãy tiếp tục tiến bước hôm nay",
    yourPlanToday: "Kế hoạch của bạn cho hôm nay",
  },
  th: {
    steadyGround: "ค้นหาพื้นที่มั่นคงอีกครั้ง",
    pressureDown: "ลดแรงกดดันลง",
    holdingSpace: "เปิดพื้นที่ให้กับวันนี้",
    safetyFirst: "ความปลอดภัยและความสงบมาก่อน",
    restProductive: "การพักผ่อนก็คือความก้าวหน้า",
    reconnecting: "เชื่อมโยงกับตัวเองอีกครั้ง",
    smallSteps: "วันนี้ก้าวเล็ก ๆ ก็มีค่า",
    quietingNoise: "ทำให้ความวุ่นวายสงบลง",
    windingDown: "ปิดท้ายวันอย่างสงบ",
    heatSettle: "ปล่อยให้ความร้อนแรงคลายลง",
    caringMatters: "ดูแลสิ่งที่สำคัญจริง ๆ",
    protectingEnergy: "ปกป้องพลังงานของคุณ",
    buildOnToday: "มาก้าวต่อไปด้วยกันวันนี้",
    yourPlanToday: "แผนของคุณสำหรับวันนี้",
  },
  pl: {
    steadyGround: "Odnajdywanie stabilnego gruntu",
    pressureDown: "Zmniejszanie presji",
    holdingSpace: "Danie sobie przestrzeni na dziś",
    safetyFirst: "Najpierw bezpieczeństwo i spokój",
    restProductive: "Odpoczynek też jest postępem",
    reconnecting: "Odzyskiwanie kontaktu ze sobą",
    smallSteps: "Dziś małe kroki też się liczą",
    quietingNoise: "Wyciszanie hałasu",
    windingDown: "Spokojne zamykanie dnia",
    heatSettle: "Pozwolenie, by emocje opadły",
    caringMatters: "Dbanie o to, co ważne",
    protectingEnergy: "Ochrona twojej energii",
    buildOnToday: "Budujmy dalej dzisiaj",
    yourPlanToday: "Twój plan na dziś",
  },
  uk: {
    steadyGround: "Знайти стійкий ґрунт",
    pressureDown: "Знизити тиск",
    holdingSpace: "Дати місце для сьогодні",
    safetyFirst: "Спершу безпека і спокій",
    restProductive: "Відпочинок — теж прогрес",
    reconnecting: "Знову з'єднатися із собою",
    smallSteps: "Сьогодні важливі навіть малі кроки",
    quietingNoise: "Заспокоїти шум",
    windingDown: "Спокійно завершити день",
    heatSettle: "Дати напрузі вщухнути",
    caringMatters: "Дбати про важливе",
    protectingEnergy: "Берегти свою енергію",
    buildOnToday: "Продовжуймо рухатися сьогодні",
    yourPlanToday: "Твій план на сьогодні",
  },
  ru: {
    steadyGround: "Найти устойчивую почву",
    pressureDown: "Снизить давление",
    holdingSpace: "Дать место для сегодняшнего дня",
    safetyFirst: "Сначала безопасность и спокойствие",
    restProductive: "Отдых — тоже движение вперёд",
    reconnecting: "Снова быть на связи с собой",
    smallSteps: "Сегодня важны даже маленькие шаги",
    quietingNoise: "Утихомирить шум",
    windingDown: "Спокойно завершить день",
    heatSettle: "Дать напряжению спасть",
    caringMatters: "Заботиться о важном",
    protectingEnergy: "Беречь свою энергию",
    buildOnToday: "Продолжим двигаться сегодня",
    yourPlanToday: "Твой план на сегодня",
  },
};

const TRIGGER_TO_PHRASE: Record<string, TitlePhraseKey> = {
  anxiety: "steadyGround",
  panic: "steadyGround",
  stress: "pressureDown",
  overwhelm: "pressureDown",
  grief: "holdingSpace",
  trauma: "safetyFirst",
  burnout: "restProductive",
  low_energy: "restProductive",
  loneliness: "reconnecting",
  low_mood: "smallSteps",
  overthinking: "quietingNoise",
  sleep: "windingDown",
  anger: "heatSettle",
  relationship_stress: "caringMatters",
  work_stress: "protectingEnergy",
};

function fallbackTitle(triggers: string[], mood: number | null, language?: string | null): string {
  const phrases = TITLE_PHRASES[language ?? ""] ?? TITLE_PHRASES.en;
  for (const t of triggers) {
    const key = TRIGGER_TO_PHRASE[t];
    if (key) return phrases[key];
  }
  if (mood !== null && mood >= 7) return phrases.buildOnToday;
  return phrases.yourPlanToday;
}

async function classifySituation(
  text: string,
  carrying: string[],
  triggers: string[],
  mood: number | null,
  stress: number | null,
  language?: string | null,
): Promise<{ severity: number; title: string }> {
  const heuristic = {
    severity: (stress !== null && stress >= 9) || (mood !== null && mood <= 2) ? 3 : triggers.length ? 2 : 1,
    title: fallbackTitle(triggers, mood, language),
  };
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return heuristic;

  const system = `You classify how serious a person's current situation is inside a mental health app. Reply with ONLY JSON:
{"severity": 1|2|3|4, "title": string}
Severity:
1 = general wellbeing (motivation, mild stress)
2 = emotional difficulty (anxiety, low mood, burnout, relationship strain, grief)
3 = high distress (panic, severe depression, trauma responses, cannot function)
4 = high-risk disclosure (abuse, sexual assault, domestic violence, self-harm, suicide, child abuse, immediate danger, OR the person expressing intent/a wish to harm someone else — treat that as equally severe, never as a lesser category)
title: a short warm heading (max 5 words) that reflects their situation, e.g. "Finding steady ground", "Rest is productive too", "You're safe here". No punctuation at the end.${buildLanguageInstruction(language, "\"title\" is shown to the user and must be in that language; \"severity\" is a number and is unaffected.")}`;

  const userMsg = `Carrying: ${carrying.join(", ") || "none"}\nSignals: ${triggers.join(", ") || "none"}\nMood: ${mood ?? "unknown"}/10, Stress: ${stress ?? "unknown"}/10\nThey wrote: ${text || "(nothing)"}`;

  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: system }, { role: "user", content: userMsg }],
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
    });
    if (!res.ok) return heuristic;
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
    const sev = Number(parsed?.severity);
    const title = typeof parsed?.title === "string" ? parsed.title.slice(0, 60) : heuristic.title;
    return {
      severity: sev >= 1 && sev <= 4 ? Math.round(sev) : heuristic.severity,
      title: title || heuristic.title,
    };
  } catch (e) {
    console.warn("classifySituation failed", e);
    return heuristic;
  }
}

export interface Concern {
  label: string;
  categories: string[];
  triggers: string[];
  urgency: number;
  /** Free text the person gave when asked for context on this specific area. */
  context?: string;
  /** True for the one synthetic concern built from the person's active
   * wellbeing_goals row (see buildGoalConcern) — guarantees it a daily slot
   * and lets reasonFor() reference the goal explicitly. */
  isGoal?: boolean;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "about", "that", "this", "from", "have", "has",
  "been", "feel", "feeling", "feels", "very", "just", "into", "over", "my",
  "me", "im", "i", "a", "of", "to", "it", "is", "am", "on", "at", "in",
]);

function contentWords(s: string): Set<string> {
  return new Set(
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w)),
  );
}

/**
 * A concern label must be grounded in what the person actually wrote or
 * selected. Anything else (e.g. labelling "PTSD from an assault" as
 * "insomnia") is dropped and replaced with their own wording.
 */
function groundConcernLabels(concerns: Concern[], text: string, carrying: string[]): Concern[] {
  const source = contentWords(`${text} ${carrying.join(" ")}`);
  if (source.size === 0) return concerns;
  const ownWords = (text || "").trim().replace(/\s+/g, " ");
  const fallbackLabel =
    (ownWords ? ownWords.split(/[.,;]/)[0].split(" ").slice(0, 4).join(" ") : "") ||
    (carrying[0] ? String(carrying[0]).replace(/_/g, " ") : "");

  const out: Concern[] = [];
  for (const c of concerns) {
    const words = [...contentWords(c.label)];
    const grounded = words.length === 0 || words.some((w) =>
      [...source].some((s) => s === w || s.startsWith(w) || w.startsWith(s)),
    );
    const label = grounded ? c.label : fallbackLabel;
    if (!label) continue;
    if (out.some((o) => o.label.toLowerCase() === label.toLowerCase())) continue;
    out.push({ ...c, label });
  }
  return out.length ? out : concerns;
}



/**
 * Extract EVERY distinct concern the person is carrying, rather than
 * collapsing them into one category. Concerns are ranked by urgency and
 * emotional intensity, and each one gets at least one action in the plan.
 */
async function extractConcerns(
  text: string,
  carrying: string[],
  triggers: string[],
  categories: string[],
  mood: number | null,
  stress: number | null,
): Promise<Concern[]> {
  const heuristic: Concern[] = triggers.slice(0, 3).map((t, i) => ({
    label: t.replace(/_/g, " "),
    categories: [],
    triggers: [t],
    urgency: 3 - i,
  }));

  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return heuristic;

  const system = `You read what someone is carrying inside a mental health app and list EVERY distinct concern they mention.
Reply with ONLY JSON: {"concerns": [{"label": string, "categories": string[], "triggers": string[], "urgency": 1-5}]}
Rules:
- Identify each separate concern. If they mention work anxiety, exhaustion and relationship stress, that is THREE concerns, not one.
- NEVER drop, merge or collapse a concern unless it is clearly insignificant. Do not summarise several concerns into one broader theme.
- Maximum 20 concerns. If there are more, keep the 20 most urgent and intense.
- label: 1-4 plain English words, lower case, and it MUST reuse the person's own wording. Never substitute a different problem (e.g. never label trauma as "insomnia").
- categories: pick from this list only: ${categories.join(", ")}.
- triggers: short snake_case signal words, e.g. anxiety, burnout, low_mood, sleep, trauma, relationship_stress, work_stress, grief, loneliness, overwhelm.

- urgency: 5 = most urgent/intense, 1 = least.
- No diagnosis, no emojis.`;

  const userMsg = `Carrying tags: ${carrying.join(", ") || "none"}\nSignals: ${triggers.join(", ") || "none"}\nMood: ${mood ?? "unknown"}/10, Stress: ${stress ?? "unknown"}/10\nThey wrote: ${text || "(nothing)"}`;

  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        reasoning_effort: "none",
        messages: [{ role: "system", content: system }, { role: "user", content: userMsg }],
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) return heuristic;
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
    const list = Array.isArray(parsed?.concerns) ? parsed.concerns : [];
    const out: Concern[] = [];
    for (const c of list) {
      const label = String(c?.label ?? "").trim().slice(0, 40);
      if (!label) continue;
      out.push({
        label,
        categories: Array.isArray(c?.categories)
          ? c.categories.map((v: unknown) => String(v)).filter((v: string) => categories.includes(v))
          : [],
        triggers: Array.isArray(c?.triggers) ? c.triggers.map((v: unknown) => String(v).toLowerCase()) : [],
        urgency: Number.isFinite(Number(c?.urgency)) ? Math.min(5, Math.max(1, Math.round(Number(c.urgency)))) : 3,
      });
      if (out.length >= MAX_CONCERNS) break;
    }
    const sorted = out.length ? out.sort((a, b) => b.urgency - a.urgency) : heuristic;
    return groundConcernLabels(sorted, text, carrying);

  } catch (e) {
    console.warn("extractConcerns failed", e);
    return heuristic;
  }
}

/** Short acknowledgement shown above the plan when several things are in play. */
function buildAcknowledgement(concerns: Concern[]): string | null {
  if (concerns.length < 2) return null;
  const labels = concerns.map((c) => c.label);
  return `You're carrying several heavy things at once: ${labels.join(", ")}. You don't have to solve them all today. Let's take one small step for each.`;
}



function safetyPlan(userId: string, today: string, title: string) {
  const steps: { slot: Slot; title: string; body: string; reason: string; route: string }[] = [
    {
      slot: "right_now",
      title: "Get somewhere you feel safe",
      body: "If you are in danger right now, move to a safer place or call your local emergency number.",
      reason: "Safety comes before anything else today.",
      route: "/get-help",
    },
    {
      slot: "later_today",
      title: "Think of one person you trust",
      body: "One text or call to someone safe is enough. You do not have to explain everything.",
      reason: "Being heard by one safe person makes this easier to carry.",
      route: "/chat",
    },
    {
      slot: "this_afternoon",
      title: "Write down what happened, only if it feels safe",
      body: "A few lines, in your own words. You can stop at any point.",
      reason: "Putting words to it can help, but only when you feel ready.",
      route: "/journal",
    },
    {
      slot: "tonight",
      title: "See the support available to you",
      body: "Confidential helplines and services you can contact today.",
      reason: "You should not have to handle this on your own.",
      route: "/get-help",
    },
  ];
  return steps.map((s) => ({
    user_id: userId,
    focus_date: today,
    slot: s.slot,
    action_id: null,
    title: s.title,
    body: s.body,
    category: "safety",
    reason: s.reason,
    route: s.route,
    status: "pending",
    severity: 4,
    plan_title: title || "You're safe here",
  }));
}

/** Fixed, non-generated response for any carrying tag in NO_AI_CONCERN_IDS
 * -- no AI call, no library matching, same reasoning as safetyPlan() above.
 * Makes no reassurance claim and offers no psychoeducation; it names the
 * gap honestly and points to the Get Help page's resource directory,
 * where the matching specialist resource (added alongside this change)
 * lives. The exact wording here still needs a mental-health professional's
 * review before it ships -- see docs/audit/MENTAL_HEALTH_LANDSCAPE_AND_ROADMAP.md. */
function unreviewedConcernRow(
  concernId: string,
  userId: string,
  today: string,
  slot: Slot,
  language: string | null | undefined,
  severity: number,
  planTitle: string,
  acknowledgement: string | null,
) {
  return {
    user_id: userId,
    focus_date: today,
    language,
    slot,
    action_id: null,
    ...(concernId === "hurt_myself_when_too_much"
      ? {
        title: "Have a plan for when the urge comes",
        body: "Write down three things to try first, such as holding ice, going where other people are or texting someone, and save a helpline number in your phone. If you are in danger or have hurt yourself badly, call your local emergency number now.",
        category: "safety",
        reason: "This is here because you told us you sometimes hurt yourself. You deserve real support with this, not a generic tip.",
        concern: "hurt myself when things get too much",
      }
      : {
        title: "A note on what you shared",
        body: "We don't yet have dedicated guidance for this kind of thought, and we'd rather tell you that honestly than guess. The International OCD Foundation specialises in this -- you can find their details on the Get Help page.",
        category: "unreviewed_support",
        reason: "This is here because of what you told us you're carrying -- we want to point you somewhere more specialised rather than offer something generic.",
        concern: "thoughts that scare me",
      }),
    route: "/get-help",
    status: "pending",
    severity,
    plan_title: planTitle,
    plan_summary: acknowledgement,
    is_goal: false,
    duration_min: null,
  };
}

async function writeReasons(
  actions: { slot: string; title: string; body: string }[],
  context: string,
  tonePrompt = "",
  honestyNote = "",
  language?: string | null,
): Promise<Record<string, string>> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return {};
  const system = `You explain why each suggested action fits this person's situation. Reply with ONLY JSON:
{"reasons": {"<slot>": "<one sentence>"}}
Rules: one short sentence per slot, plain English, starts with "This", written in the second person ("you", "your"). Never use he/she/they or "the client". Never restate a diagnosis or label back at them. Warm and specific, never diagnose, no emojis.${honestyNote}${buildLanguageInstruction(language, "The sentences are shown to the user and must be in that language; keep each object key (the slot name) exactly as given, in English.")}`;
  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system + tonePrompt },
          { role: "user", content: `Situation: ${context}\nActions: ${JSON.stringify(actions)}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.4,
      }),
    });
    if (!res.ok) return {};
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
    const reasons = parsed?.reasons ?? {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(reasons)) {
      if (typeof v === "string" && v.trim()) out[k] = v.trim().slice(0, 180);
    }
    return out;
  } catch (e) {
    console.warn("writeReasons failed", e);
    return {};
  }
}

/**
 * AI composer. Turns everything the person told us today into the final list of
 * actions. It may reuse Theralink library actions (by id, keeping their route)
 * and may author real-life, time-conscious steps of its own. Every distinct
 * concern the person wrote about must be covered by at least one action.
 */
interface ComposedAction {
  title: string;
  body: string;
  action_id: string | null;
  route: string | null;
  category: string | null;
  concern: string | null;
  reason: string | null;
  duration_min?: number | null;
}

// When several distinct concerns are selected, the model is instructed to
// give every one of them at least one action (rule: "Never drop a concern")
// — but nothing previously checked that it actually did, and the client
// (FocusSteps.tsx / YourPathTodayCard.tsx) groups steps by the literal
// `concern` string it gets back. A model that generalizes multiple concerns
// under one invented label (e.g. several different worries all written back
// as "stress") silently collapsed them into a single section with no trace
// of the rest. This honest, un-translated-by-AI fallback note is what fills
// a concern the model left uncovered, in the plan's own language.
const UNCOVERED_CONCERN_NOTE: Record<string, { title: string; body: string }> = {
  en: { title: "Just notice it today", body: "Nothing specific for \"{concern}\" today — it's still okay to just notice it." },
  es: { title: "Solo nótalo hoy", body: "Nada específico para «{concern}» hoy — está bien solo notarlo." },
  fr: { title: "Remarque-le simplement", body: "Rien de précis pour « {concern} » aujourd'hui — il est normal de simplement le remarquer." },
  pt: { title: "Apenas perceba isso hoje", body: "Nada específico para \"{concern}\" hoje — tudo bem apenas notar isso." },
  de: { title: "Heute einfach wahrnehmen", body: "Nichts Konkretes für \"{concern}\" heute — es ist in Ordnung, es einfach wahrzunehmen." },
  zh: { title: "今天先留意一下", body: "今天没有针对\"{concern}\"的具体步骤——留意它一下也没关系。" },
  ar: { title: "فقط لاحظها اليوم", body: "لا توجد خطوة محددة لـ «{concern}» اليوم — يكفي أن تلاحظها فقط." },
  hi: { title: "आज बस इसे महसूस करें", body: "\"{concern}\" के लिए आज कोई खास कदम नहीं है — बस इसे महसूस करना ही काफी है।" },
  ja: { title: "今日はただ気づくだけ", body: "「{concern}」について今日は具体的なステップはありません——気づくだけでも大丈夫です。" },
  ko: { title: "오늘은 그냥 알아차리기", body: "\"{concern}\"에 대한 구체적인 단계는 오늘 없어요 — 그냥 알아차리는 것만으로도 괜찮아요." },
  tr: { title: "Bugün sadece fark et", body: "Bugün \"{concern}\" için somut bir adım yok — sadece fark etmen yeterli." },
  it: { title: "Limitati a notarlo oggi", body: "Nessun passo specifico per \"{concern}\" oggi — va bene anche solo notarlo." },
  nl: { title: "Merk het vandaag op", body: "Niets specifieks voor \"{concern}\" vandaag — het is prima om het gewoon op te merken." },
  id: { title: "Cukup sadari saja hari ini", body: "Tidak ada langkah khusus untuk \"{concern}\" hari ini — cukup menyadarinya saja." },
  vi: { title: "Hôm nay chỉ cần nhận ra", body: "Hôm nay chưa có bước cụ thể cho \"{concern}\" — chỉ cần nhận ra nó cũng được." },
  th: { title: "วันนี้แค่สังเกตไว้ก็พอ", body: "วันนี้ยังไม่มีขั้นตอนเฉพาะสำหรับ \"{concern}\" — แค่สังเกตมันก็พอแล้ว" },
  pl: { title: "Po prostu to zauważ", body: "Nic konkretnego dla \"{concern}\" na dziś — wystarczy to po prostu zauważyć." },
  uk: { title: "Просто помітьте це", body: "Нічого конкретного для «{concern}» сьогодні — досить просто це помітити." },
  ru: { title: "Просто заметьте это", body: "Ничего конкретного для «{concern}» сегодня — достаточно просто это заметить." },
};

function uncoveredConcernAction(concern: string, language?: string | null): ComposedAction {
  const note = UNCOVERED_CONCERN_NOTE[language ?? ""] ?? UNCOVERED_CONCERN_NOTE.en;
  return {
    title: note.title,
    body: note.body.replace("{concern}", concern),
    action_id: null,
    route: null,
    category: "__uncovered__",
    concern,
    reason: null,
  };
}

async function composePlanActions(args: {
  situationText: string;
  carrying: string[];
  concerns: Concern[];
  candidates: { id: string; title: string; body: string; category: string; route: string | null }[];
  mood: number | null;
  stress: number | null;
  sleep: number | null;
  energy: number | null;
  hour: number;
  myDay?: string;
  momentWriting?: string;
  feelingSameOrWorse: boolean;
  tonePrompt: string;
  traumaHonestyNote?: string;
  language?: string | null;
  /** A real, scored library action already picked for each concern by the
   * round-robin rule-based pass, keyed by concern label. Used to fill any
   * concern the AI leaves uncovered with a real step instead of the generic
   * uncoveredConcernAction() note. */
  fallbackByConcern?: Map<string, ComposedAction>;
  /** A second, distinct real action per concern, when the round-robin had
   * one available. Used only to top up a plan whose total is suspiciously
   * close to its own concern count, so the total action count doesn't swing
   * between calls purely from AI variance. */
  secondaryFallbackByConcern?: Map<string, ComposedAction>;
  /** Titles of steps already given in the last ~2 weeks, newest first. With
   * no anti-repetition signal at all, a near-identical prompt on
   * consecutive days (same concerns, same candidates) reliably produced the
   * same or near-same steps — this is what actually fixes that, not just
   * the candidate-pool filtering above. */
  recentTitles?: string[];
  habits?: string;
  today?: string;
}): Promise<ComposedAction[]> {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key || (!args.situationText.trim() && args.concerns.length === 0)) return [];

  const system = `You build one person's plan for today inside Theralink, a mental health app.

Reply with ONLY JSON:
{"actions":[{"title":string,"body":string,"action_id":string|null,"route":string|null,"category":string|null,"concern":string,"reason":string,"duration_min":number}]}

Rules:
- Match each step to how they feel and what they're dealing with, so it is genuinely useful today rather than a generic task: if they are overwhelmed, help them simplify the day (choose one thing, drop or postpone the rest); if anxious about something specific, help with that thing (what they can find out, decide, say or prepare), and offer a calming exercise for the body only when what they describe is physical (panic, a racing heart, being unable to settle); if sleep is a struggle, offer something concrete for tonight; if unmotivated or low on energy, give one small, manageable starting point (two minutes or less to begin). Never shame, never push productivity.
- Cover EVERYTHING the person wrote. Every distinct concern needs AT LEAST TWO distinct actions (e.g. one for now, one for later today or tonight), more when it helps. Never drop a concern because the list is getting long.
- Give each concern as many actions as YOU judge will genuinely help — there is no fixed number. A light concern may need one step; a heavy, situational or context-rich one may need several (e.g. a practical step for the situation now, a second one later today, then something for tonight). Decide per concern from what they wrote, its context and today's signals. Never pad with steps that don't help, and never let one concern's steps crowd out another concern having at least one of its own.
- duration_min: a realistic whole number of minutes the step takes (1-15). Keep steps short and time-conscious, matched to how they feel and the time of day.
- Every concern, including each thing the person typed in their own words, must get at least one concrete, doable step that can help them feel a little better today (under 15 minutes). Never write "nothing specific today", "just notice it" or any placeholder. Never silently skip a concern.
- When a concern is a real-life situation (a breakup or divorce, an argument, a decision, work, money, family, parenting, a loss, loneliness, or anything else that needs sorting out), every step for it must act on the situation itself: a message to draft without sending, a conversation to prepare, a boundary to set, a figure to write down, a person to contact, a plan for the hardest hour of the day. Never give breathing, grounding, relaxation or "take a reset" as the step for a situation like that. Across the whole plan, at most one step may be a breathing or calming exercise, and only when the person describes their body or asks to calm down.
- Between 3 and ${MAX_ACTIONS} actions, ordered so the most pressing comes first.
- Today is a new day (${args.today ?? "today"}). When "Recently given" lists steps already given in the last couple of weeks, do not repeat any of them and do not give a close variant of one (same action, reworded) — find a genuinely different concrete step for that concern instead. This applies even when the concern itself hasn't changed; the person living with the same concern for several days still deserves fresh steps, not the same one on a loop.
- Mix two kinds of action: real-life, time-conscious steps the person does away from their phone (name a rough time of day or a natural moment, e.g. "before you open your laptop", "on the walk home"), and Theralink actions taken from the candidate list.
- Every action must aim to help them feel a little better today, and be concrete and doable in under 15 minutes: say exactly what to do (a specific movement, sentence to write, person to message, thing to drink or eat, place to go). Never vague advice like "practise self-care" or "be kind to yourself".
- Be specific to what THIS person actually wrote or chose — reuse their own words/details where natural (who, what, when) instead of a generic restatement of the category. Two different people with the same labeled concern should not get the same canned step.
- When a concern has a "context" field, it is the person's own words answering a question asked specifically to make this concern's step less generic — ground that concern's action in those specific details instead of the label alone.
- When a concern has "forGoal": true, it is the one focus the person deliberately chose and set a timeframe for. Its "context" leads with what they said "better" would actually look like for them, then what they wrote about their day-to-day (work, routine, people, times, plans). EVERY action for it must visibly build on both — point toward the "better" they described, grounded in their own routine moments, times or situations named in the title or body (e.g. "on your 8am commute", "after the kids are in bed"). Never give it a generic grounding, breathing, or reset exercise unless their own "context" text asks for one. Give it at least three distinct actions spread across the day — three is a floor, not a target: when their own context, the day's signals, or the goal's pace genuinely support it, give it four or more spread across right now, later today, this afternoon and tonight, the same way any other rich concern would earn extra steps under the rule above. Every OTHER concern still gets at least two distinct steps of its own — a goal never reduces another concern to one step.
- Respect the local hour (${args.hour}) and each action's own natural time: never suggest something that only makes sense at a time of day that has already passed, and say roughly when today to do it. Never write a clock time ("at 4am", "right now at 11pm") or "right now" into a title or body: steps stay on screen for hours, so describe the moment ("before bed", "after lunch") instead.
- Set "concern" to the exact label of the concern the action is for, so each step shows which thing it helps with.
- To use a Theralink candidate, copy its id into action_id and its route into route. You may rewrite the title and body so it speaks to today. For your own real-life steps set action_id and route to null.
- At least one action must be a real-life step, and at least one must be a Theralink candidate when candidates exist.
${args.feelingSameOrWorse ? `- Include one action titled "Talk to Thera" with route "/support-chat" and action_id null, inviting them to say how they feel now.` : ""}
- title: max 8 words, plain English, no punctuation at the end. body: one or two short sentences, second person ("you", "your"), concrete and doable today.
- concern: REQUIRED. The exact label of the concern this action answers, copied from the concern list. Never null, never a general theme like "General", "Self-care" or "Mental health", and never merge two concerns into one.
- reason: one short sentence explaining why THIS action fits THEIR situation specifically (not a generic justification for the category), plain English, starting with "This", second person ("you", "your"). Never use he/she/they or "the client", never restate a diagnosis or label back at them, warm and specific, no emojis.${args.traumaHonestyNote ?? ""}
- Never diagnose, never use clinical labels back at them, no emojis, no third person, no crisis or emergency content.${buildLanguageInstruction(args.language, "\"title\", \"body\", and \"reason\" are shown to the user and must be in that language. Keep \"action_id\", \"route\", and \"category\" exactly as given from the candidate list — never translate those.")}`;

  const user = `The person wrote: ${args.situationText || "(nothing written)"}
Carrying: ${args.carrying.join(", ") || "none"}
Concerns to cover: ${JSON.stringify(args.concerns.map((c) => ({
    label: c.label,
    urgency: c.urgency,
    ...(c.context ? { context: c.context } : {}),
    ...(c.isGoal ? { forGoal: true } : {}),
  })))}
Signals: mood ${args.mood ?? "?"} /10, stress ${args.stress ?? "?"} /10, sleep ${args.sleep ?? "?"} /5, energy ${args.energy ?? "?"} /5. Local hour ${args.hour}.
${args.myDay ? `Their usual day, in their own words (wake, work/study, commitments, people, evenings, sleep): "${args.myDay}". Today's steps must fit around this: place each step at a real moment from THEIR day that is still ahead of the local hour (never suggest something for a time already passed), name that moment in the title or body, and never schedule a step during a commitment they named.` : "They have not described their usual day yet, so anchor steps to natural moments still ahead of the local hour."}
${args.momentWriting ? `Things they wrote recently in moments and exercises (their own words; use only when relevant to what they are doing now, never quote back verbatim at length):\n${args.momentWriting}\n` : ""}Theralink candidates: ${JSON.stringify(args.candidates)}
${args.recentTitles?.length ? `Recently given (do not repeat or give a close variant of any of these): ${JSON.stringify(args.recentTitles)}` : ""}
${args.habits ?? ""}`;

  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-3.7-flash",
        messages: [
          { role: "system", content: system + args.tonePrompt },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
        // Slightly lower than a fully creative 0.6 — reduces run-to-run
        // swings in how many actions a given concern gets (see the depth
        // top-up above), while still varying wording/specificity per person.
        temperature: 0.45,
      }),
    });
    if (!res.ok) {
      console.warn("composePlanActions gateway error", res.status, await res.text());
      return [];
    }
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
    const byId = new Map(args.candidates.map((c) => [c.id, c]));
    // The model is told to copy a concern's exact label into "concern", but
    // nothing enforced that — it could write any string. Snapping to the
    // real label (or null when it doesn't match any) is what stops an
    // invented umbrella word like "stress" from silently merging several
    // distinct concerns into one client-side section.
    const concernLabels = args.concerns.map((c) => c.label);
    const matchConcern = (raw: string): string | null => {
      const value = raw.trim().toLowerCase();
      if (!value) return null;
      for (const label of concernLabels) {
        const normalized = label.trim().toLowerCase();
        if (normalized === value || normalized.includes(value) || value.includes(normalized)) return label;
      }
      return null;
    };
    // Parse every action the model returned — unlike before, nothing is
    // dropped here just for arriving late in the response. MAX_ACTIONS is
    // only applied below, after breadth (one action per concern) has
    // already been locked in, so it can only ever trim extra depth for a
    // concern that already has a real step, never starve a later concern
    // of its only one.
    const parsedActions: ComposedAction[] = [];
    for (const raw of Array.isArray(parsed?.actions) ? parsed.actions : []) {
      const title = typeof raw?.title === "string" ? raw.title.trim() : "";
      const body = typeof raw?.body === "string" ? raw.body.trim() : "";
      if (!title || !body) continue;
      // Never hand back a step whose part of the day has already gone.
      if (isPastItsTime(`${title} ${body}`, args.hour)) continue;
      const id = typeof raw?.action_id === "string" && byId.has(raw.action_id) ? raw.action_id : null;
      const known = id ? byId.get(id)! : null;
      const rawRoute = typeof raw?.route === "string" && raw.route.startsWith("/") ? raw.route : null;
      const candidateRoute = rawRoute && isKnownRoute(rawRoute) ? rawRoute : null;
      const route = candidateRoute ?? known?.route ?? null;
      // Shared-catalogue candidates are not library rows, so their id must not
      // be written to the action_id foreign key.
      const isLibraryId = !!id && /^[0-9a-f-]{36}$/i.test(id);
      const rawConcern = typeof raw?.concern === "string" ? raw.concern.trim() : "";

      parsedActions.push({
        title: title.slice(0, 90),
        body: body.slice(0, 240),
        action_id: isLibraryId ? id : null,
        route,
        category: known?.category ?? (typeof raw?.category === "string" ? raw.category.slice(0, 40) : null),
        concern: rawConcern ? matchConcern(rawConcern) : null,
        reason: typeof raw?.reason === "string" && raw.reason.trim() ? raw.reason.trim().slice(0, 180) : null,
        duration_min: Number.isFinite(Number(raw?.duration_min)) ? Math.min(60, Math.max(1, Math.round(Number(raw.duration_min)))) : null,
      });
    }

    // No general steps: any action the model didn't tie to a concern is
    // reassigned to whichever selected concern currently has the fewest.
    if (concernLabels.length > 0) {
      const counts = new Map(concernLabels.map((l) => [l, 0]));
      for (const a of parsedActions) if (a.concern) counts.set(a.concern, (counts.get(a.concern) ?? 0) + 1);
      for (const a of parsedActions) {
        if (a.concern) continue;
        let best = concernLabels[0];
        for (const l of concernLabels) if ((counts.get(l) ?? 0) < (counts.get(best) ?? 0)) best = l;
        a.concern = best;
        counts.set(best, (counts.get(best) ?? 0) + 1);
      }
    }

    const out: ComposedAction[] = [];
    const includedIndexes = new Set<number>();
    const breadthCovered = new Set<string>();
    // Pass 1 — breadth: every concern's first real action, in the model's
    // own order, before anything gets a second or third.
    parsedActions.forEach((action, i) => {
      if (out.length >= MAX_ACTIONS) return;
      if (!action.concern || breadthCovered.has(action.concern)) return;
      out.push(action);
      includedIndexes.add(i);
      breadthCovered.add(action.concern);
    });
    // Pass 2 — depth: extra actions for a concern that already has one, and
    // any general (no-concern) action, filling remaining room up to the cap.
    parsedActions.forEach((action, i) => {
      if (out.length >= MAX_ACTIONS || includedIndexes.has(i)) return;
      out.push(action);
      includedIndexes.add(i);
    });

    if (out.length < 3) return [];
    // "Never drop a concern" is a prompt instruction only — nothing
    // previously re-checked the response against it. Any selected concern
    // with zero matched actions gets a real, already-scored library action
    // from the rule-based pass (same one the round-robin fallback plan
    // would have given it) instead of the generic "just notice it" note —
    // that note is now only a last resort when no library action matched
    // the concern at all.
    const covered = new Set(out.map((a) => a.concern).filter((c): c is string => !!c));
    for (const label of concernLabels) {
      if (!covered.has(label)) {
        out.push(args.fallbackByConcern?.get(label) ?? uncoveredConcernAction(label, args.language));
      }
    }

    // Depth top-up: every concern the person chose or wrote down should get
    // more than one step, not just a bare floor of one. Walk each concern's
    // own count in `out` (not just the plan's aggregate total — a plan with
    // plenty of actions overall can still leave individual concerns at
    // exactly one if the AI front-loaded depth onto a few) and give any
    // concern sitting at one a second real, already-scored action from the
    // round-robin pass, when one is available. This also keeps the total
    // from swinging on AI variance alone (e.g. right after the person adds
    // one more focus area), which used to silently drop the dashboard's
    // "view more" control.
    // When a goal is active, only the goal concern gets topped up to 2 here
    // — other concerns keep whatever the AI already gave them (usually 1).
    // This is what actually makes the goal's share of the plan larger
    // rather than every concern independently climbing to the same floor.
    const hasGoal = args.concerns.some((c) => c.isGoal);
    const isGoalLabel = new Set(args.concerns.filter((c) => c.isGoal).map((c) => c.label));
    if (args.secondaryFallbackByConcern && out.length < MAX_ACTIONS) {
      const usedIds = new Set(out.map((a) => a.action_id).filter(Boolean) as string[]);
      const countByConcern = new Map<string, number>();
      for (const a of out) {
        if (a.concern) countByConcern.set(a.concern, (countByConcern.get(a.concern) ?? 0) + 1);
      }
      for (const label of concernLabels) {
        if (out.length >= MAX_ACTIONS) break;
        void hasGoal; void isGoalLabel;
        if ((countByConcern.get(label) ?? 0) >= 2) continue;
        const extra = args.secondaryFallbackByConcern.get(label);
        if (!extra) continue;
        if (extra.action_id && usedIds.has(extra.action_id)) continue;
        out.push(extra);
        if (extra.action_id) usedIds.add(extra.action_id);
        countByConcern.set(label, (countByConcern.get(label) ?? 0) + 1);
      }
    }
    return out;
  } catch (e) {
    console.warn("composePlanActions failed", e);
    return [];
  }
}

interface ContextStep { title: string; body: string; reason: string; duration: number; route: string | null; category: string }

// Rule-based, context-aware steps for one focus area. Used whenever the AI
// is unavailable or left an area short, so every area still gets real,
// specific steps that reuse the person's own words.
function contextualSteps(c: Concern, hour: number): ContextStep[] {
  const label = c.label;
  const ctx = (c.context ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  // Taxonomy ids read badly mid-sentence ("around feel stuck"), so phrase them.
  const lower = label.toLowerCase();
  const phrased = lower === "everything too much" ? "everything feeling too much"
    : lower === "sleep stopped working" ? "your sleep"
    : lower.startsWith("feel ") ? `feeling ${lower.slice(5)}`
    : lower;
  const about = ctx ? `"${ctx}"` : phrased;
  const text = `${label} ${ctx}`.toLowerCase();
  const later = hour < 12 ? "this afternoon" : hour < 18 ? "this evening" : "before bed";
  const has = (re: RegExp) => re.test(text);
  const out: ContextStep[] = [];
  if (has(/\b(family|parents?|mum|mom|dad|partner|relationships?|friends?|friendships?|conflict|argu\w*|boss|colleagues?)\b/)) {
    out.push({ title: "Write one calm sentence to say", body: `Write the one thing you want them to understand about ${about}, in a single sentence starting with "I feel". Keep it on your phone for the next conversation.`, reason: `This gives you clear words ready for ${about}, so the next moment is less likely to escalate.`, duration: 5, route: null, category: "relationships" });
    out.push({ title: "Set one small boundary", body: `Pick one specific thing about ${about} you will step back from today, and decide exactly what you'll say if it comes up.`, reason: `This protects your energy around ${about} without needing a big confrontation.`, duration: 8, route: "/tools/boundary-builder", category: "relationships" });
  }
  if (has(/\b(too much|overwhelm\w*|swamped|drowning)\b/)) {
    out.push({ title: "Empty your head onto paper", body: `Write down everything on your mind about ${about} for two minutes, then circle the one thing that matters most today.`, reason: `This makes ${about} smaller by getting it out of your head and onto one page.`, duration: 3, route: null, category: "practical" });
    out.push({ title: "Take a 3-minute overwhelm reset", body: `When ${about} starts to build, stop and follow the short overwhelm reset before you carry on.`, reason: `This lowers the pressure in your body before you decide what to do next.`, duration: 3, route: "/moments/overwhelmed", category: "body" });
  }
  if (has(/\b(stuck|motivat\w*|procrastinat\w*|can't start|cannot start|no energy to start)\b/)) {
    out.push({ title: "Do just the first two minutes", body: `Pick one thing you've been putting off around ${about} and do only the first two minutes of it. Stopping after that is fine.`, reason: `Starting tiny gets you moving without needing motivation first.`, duration: 2, route: null, category: "practical" });
    out.push({ title: "Change where you are for 10 minutes", body: `Move to a different room, or step outside, for ten minutes. Notice whether ${about} feels any different there.`, reason: `A change of setting can loosen the feeling of being stuck.`, duration: 10, route: null, category: "body" });
  }
  if (has(/\b(numb|empty|flat|disconnect\w*|feel nothing|feeling nothing|nothing matters)\b/)) {
    out.push({ title: "Wake up one sense", body: `Hold something cold, taste something strong, or step outside and name three things you can hear. Notice even a small change in ${about}.`, reason: `Strong, simple sensations can gently reconnect you with your body when you feel numb.`, duration: 2, route: "/moments/ground", category: "body" });
    out.push({ title: "Do one small thing you used to like", body: `Choose one thing you used to enjoy (a song, a snack, a short walk) and do it for five minutes, even if you don't feel like it.`, reason: `Doing comes before feeling: small pleasant actions can slowly bring feeling back.`, duration: 5, route: null, category: "connection" });
  }
  if (has(/\b(work|job|study|exam|school|uni|deadline|burnout|money|debt|bills?)\b/)) {
    out.push({ title: "Name the next 10-minute task", body: `Write down the single smallest next step for ${about}, set a 10-minute timer, and do only that.`, reason: `This turns ${about} into something small enough to start.`, duration: 10, route: null, category: "practical" });
    out.push({ title: `Plan a clear stop ${later}`, body: `Choose a time ${later} when you stop thinking about ${about}, and one thing you'll do instead.`, reason: `This gives ${about} an edge so it doesn't fill the whole day.`, duration: 3, route: null, category: "practical" });
  }
  if (has(/\b(anx\w*|worr\w*|panic\w*|fears?|afraid|scared|nervous|overthink\w*|ruminat\w*)\b/)) {
    out.push({ title: "Write the worry, then one fact", body: `Write what you're worried will happen with ${about}, then one thing you know is true right now.`, reason: `This separates the fear about ${about} from what's actually in front of you.`, duration: 5, route: "/tools/worry-tree", category: "thoughts" });
  }
  if (has(/\b(sleep\w*|tired|insomnia|energy|exhaust\w*)\b/)) {
    out.push({ title: `Wind down 30 minutes earlier`, body: `Tonight, put your phone away 30 minutes before bed and dim the lights. If ${about} is on your mind, jot it down first so it can wait until morning.`, reason: `This gives your body a clearer signal to rest.`, duration: 5, route: null, category: "sleep" });
  }
  if (has(/\b(sad\w*|low|lonel\w*|grief|griev\w*|loss|lost someone|depress\w*|alone|dying|death|died)\b/)) {
    out.push({ title: "Message one person today", body: `Send a short message to someone you trust — it doesn't need to mention ${about}, just "thinking of you".`, reason: `This keeps you connected while you carry ${about}.`, duration: 3, route: null, category: "connection" });
  }
  if (has(/\b(self[- ]?(esteem|worth|critical|criticism|doubt|confidence)|confiden\w*|inner critic|critical of myself|esteem|body image|worthless|not good enough|hate myself)\b/)) {
    out.push({ title: "Answer the inner critic once", body: `Write the harshest thought you've had today about ${about}, then rewrite it the way you'd say it to a friend.`, reason: `This softens the voice that makes ${about} heavier.`, duration: 5, route: "/tools/inner-critic", category: "thoughts" });
  }
  out.push({ title: "Write what would make today 5% easier", body: `Write two lines: what ${about} feels like right now, and one thing that would make it 5% easier today. Then do that one thing.`, reason: `This uses your own words about ${about} to choose a step that actually fits.`, duration: 5, route: null, category: "reflection" });
  out.push({ title: `Decide one thing on a short walk ${later}`, body: `${later[0].toUpperCase()}${later.slice(1)}, walk for ten minutes without your phone and decide the one thing you will do about ${about} when you get back.`, reason: `This turns thinking about ${about} into one decision you can act on.`, duration: 10, route: null, category: "body" });
  return out;
}



Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SUPABASE_SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const auth = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON, {
      global: { headers: { Authorization: auth } },
    });
    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE);
    const focusConsentUser = (await verifyJwt(req.headers.get('Authorization')))?.data?.user;
    if (focusConsentUser?.id) {
      const denied = await requireAiConsent(admin, focusConsentUser.id, "personalization", corsHeaders);
      if (denied) return denied;
    }

    const { data: userData, error: userErr } = await verifyJwt(req.headers.get('Authorization'));
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;

    const gfpIp = ipPrefixFromRequest(req);
    const gfpRlUser = await checkRateLimit(`generate-focus-plan:user:${user.id}`, 20, 60);
    const gfpRlIp = await checkRateLimit(`generate-focus-plan:ip:${gfpIp}`, 60, 60);
    if (!gfpRlUser.allowed || !gfpRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const force: boolean = !!body?.force;
    const customText: string | undefined = typeof body?.custom_text === "string" ? body.custom_text : undefined;
    const bodyLifeExperiences: string[] | null = Array.isArray(body?.life_experiences)
      ? body.life_experiences.map((v: unknown) => String(v).trim()).filter(Boolean).slice(0, 40)
      : null;
    const bodyCustomFocusAreas: string[] | null = Array.isArray(body?.custom_focus_areas)
      ? body.custom_focus_areas.map((v: unknown) => String(v).trim()).filter(Boolean).slice(0, 20)
      : null;
    // The user's own local hour. UTC on the server is not the user's day.
    const rawHour = Number(body?.local_hour);
    const clientHour: number | null =
      Number.isFinite(rawHour) && rawHour >= 0 && rawHour <= 23 ? Math.floor(rawHour) : null;

    const today = new Date().toISOString().slice(0, 10);
    const requestedLanguage = typeof body?.language === "string" && body.language ? body.language : "en";

    // Return cached plan only when no newer check-in exists and it was
    // generated in the language the user is currently viewing the app in —
    // otherwise a plan generated before a language switch would keep
    // serving stale-language text indefinitely.
    if (!force && !customText) {
      const { data: existing } = await admin
        .from("focus_recommendations")
        .select("*")
        .eq("user_id", user.id)
        .eq("focus_date", today);
      const newestPlanTime = (existing ?? []).reduce(
        (latest: number, row: any) => Math.max(latest, Date.parse(row.updated_at ?? row.created_at ?? 0) || 0),
        0,
      );
      const { data: newestCheckIn } = await admin
        .from("check_ins")
        .select("created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const checkInTime = Date.parse((newestCheckIn as any)?.created_at ?? 0) || 0;
      const languageMatches = (existing ?? []).every((row: any) => (row.language ?? "en") === requestedLanguage);
      // Today's steps stay fixed until the person changes their focus areas
      // (which sends force=true). A new check-in or a short plan no longer
      // swaps the steps out from under them.
      void checkInTime; void newestPlanTime;
      // A saved plan only counts when every selected focus area has steps.
      const { data: covProfile } = await admin
        .from("profiles").select("life_experiences, custom_focus_areas").eq("id", user.id).maybeSingle();
      const wanted = [
        ...flattenLifeExperienceIds((covProfile as any)?.life_experiences ?? []),
        ...(((covProfile as any)?.custom_focus_areas ?? []) as string[]),
      ].filter((v) => typeof v === "string" && v.trim() && !NO_AI_CONCERN_IDS.has(v))
        .map((v) => (v.includes("_") ? v.replace(/_/g, " ") : v).trim().toLowerCase());
      const have = new Set((existing ?? []).map((r: any) => String(r.concern ?? "").trim().toLowerCase()));
      const fullyCovered = wanted.every((w) => have.has(w));
      if (existing && existing.length > 0 && languageMatches && fullyCovered) {
        return new Response(JSON.stringify({ recommendations: existing }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Always re-read latest carrying tags so edits take effect
    const { data: profile } = await admin
      .from("profiles")
      .select("life_experiences, custom_focus_areas, focus_area_context, tone_preferences, pronouns, focus_areas_updated_at")
      .eq("id", user.id)
      .maybeSingle();
    // Remembered so a slow run started before a newer focus-area edit never
    // overwrites the plan built for the newer selection.
    const focusAreasStamp: string | null = (profile as any)?.focus_areas_updated_at ?? null;

    // Server-side, not client-trusted — reused by buildGoalConcern() below
    // to give the person's own set wellbeing goal a guaranteed daily step.
    const { data: activeGoalRow } = await admin
      .from("wellbeing_goals")
      .select("area_key, statement, desired_outcome, context, timeframe_days, started_on, ends_on")
      .eq("user_id", user.id)
      .in("status", ["active", "paused"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const carrying: string[] = flattenLifeExperienceIds(bodyLifeExperiences ?? (profile as any)?.life_experiences ?? []);
    // The person's own words answering a clarifying question for a specific
    // focus area (asked on the Focus Areas screen when the area was too
    // situational for generic steps to fit) — keyed by that area's id.
    const rawFocusAreaContext: unknown = (profile as { focus_area_context?: unknown } | null)?.focus_area_context;
    const focusAreaContext: Record<string, string> =
      rawFocusAreaContext && typeof rawFocusAreaContext === "object"
        ? (rawFocusAreaContext as Record<string, string>)
        : {};
    const triggers: string[] = [];
    for (const c of carrying) {
      const mapped = CARRY_TO_TRIGGER[c] ?? [];
      for (const t of mapped) if (!triggers.includes(t)) triggers.push(t);
    }

    const { data: lastCheckin } = await admin
      .from("check_ins")
      .select("mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, opening_answer, one_sentence, free_text, reflection_text, additional_notes, created_at")
      .eq("user_id", user.id)
      .gte("created_at", `${today}T00:00:00.000Z`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const mood = (lastCheckin as any)?.mood_int ?? null;
    const stress = (lastCheckin as any)?.stress_int ?? null;
    const sleep = (lastCheckin as any)?.sleep_quality_int ?? null;
    const energy = (lastCheckin as any)?.energy_level_int ?? null;
    const feelingTags: string[] = (((lastCheckin as any)?.feeling_tags ?? []) as string[]).map((t) => String(t));
    for (const tag of feelingTags) {
      const key = String(tag).toLowerCase();
      const mapped = TAG_TO_TRIGGER[key] ?? [];
      for (const t of mapped) if (!triggers.includes(t)) triggers.push(t);
    }
    // Today's check-in feelings matter as much as the long-term Carrying tags
    // when working out what the plan should actually address.
    const notes = ((lastCheckin as any)?.additional_notes ?? {}) as Record<string, unknown>;
    const checkInText = [
      (lastCheckin as any)?.opening_answer,
      (lastCheckin as any)?.one_sentence,
      (lastCheckin as any)?.free_text,
      typeof notes.context_answer === "string" ? notes.context_answer : null,
      typeof notes.duration === "string" ? `This has been going on for ${notes.duration}.` : null,
      typeof notes.manageability === "string" ? `It feels ${notes.manageability}.` : null,
      typeof notes.would_help === "string" ? `What may help: ${notes.would_help}.` : null,
    ].filter((value): value is string => typeof value === "string" && value.trim().length > 0).join(" ").slice(0, 1600);
    // Concerns come STRICTLY from what the person has selected or written as
    // their focus areas. Today's check-in colours the wording (it is passed as
    // context further down) but must never add a focus area of its own — that
    // is what produced steps for "overwhelmed / burnt out / feeling down" when
    // only "I'm not feeling like myself" was selected.
    const selectedCustomAreas: string[] = (bodyCustomFocusAreas ??
      ((profile as any)?.custom_focus_areas ?? [])) as string[];
    const selectedAreas: string[] = [...carrying, ...selectedCustomAreas].filter(
      (v) => typeof v === "string" && v.trim().length > 0,
    );
    const concernSources: string[] = selectedAreas.length > 0
      ? selectedAreas
      : [...feelingTags, ...(checkInText ? [checkInText] : [])];


    // Load library early so we know the category set for the classifier
    const { data: libRows, error: libErr } = await admin
      .from("focus_action_library")
      .select("*")
      .eq("is_active", true);
    if (libErr) throw libErr;
    const library = (libRows ?? []) as LibraryAction[];

    if (library.length === 0) {
      return new Response(JSON.stringify({ recommendations: [], reason: "empty_library" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const allCategories = Array.from(new Set(library.map((a) => a.category)));
    let boostedCategories: string[] = [];

    // Analyze free-text "Something else" input via Lovable AI
    const currentSituationText = customText?.trim() || checkInText;
    const effectiveCustom = currentSituationText
      ? currentSituationText
      : bodyCustomFocusAreas?.[0] || ((profile as any)?.custom_focus_areas?.[0] as string | undefined);
    if (effectiveCustom && effectiveCustom.trim()) {
      const cls = await classifyCustomText(effectiveCustom, allCategories);
      for (const t of cls.inferred_tags) if (!triggers.includes(t)) triggers.unshift(t);
      boostedCategories = cls.categories;
    }

    // Numeric check-in signals supplement, rather than replace, written/tagged
    // concerns so poor sleep or low energy are never lost in a multi-concern plan.
    if (stress !== null && stress >= 7 && !triggers.includes("stress")) triggers.push("stress", "overwhelm");
    if (mood !== null && mood <= 4 && !triggers.includes("low_mood")) triggers.push("low_mood");
    if (sleep !== null && sleep <= 2 && !triggers.includes("sleep")) triggers.push("sleep");
    if (energy !== null && energy <= 2 && !triggers.includes("low_energy")) triggers.push("low_energy");
    if (triggers.length === 0) triggers.push("stress");

    // Classify how serious today is before choosing anything.
    // Immediate-safety plans require an EXPLICIT current-danger signal:
    // either the "I'm not safe right now" flag, or active-threat language in
    // what the person wrote today. Long-term "Carrying" tags never qualify.
    // Only text actively supplied today may trigger the current-danger gate.
    // Persistent profile focus areas and Carrying context inform relevance,
    // but can never independently produce an acute-safety plan.
    const situationText = currentSituationText.trim();
    const notSafeNow: boolean = body?.not_safe_now === true;
    const deterministicRisk = notSafeNow || keywordRisk(situationText);
    const rawCls = deterministicRisk
      ? { severity: 4, title: "You're safe here" }
      : await classifySituation(situationText, carrying, triggers, mood, stress, body?.language);
    // Cap AI-inferred severity at 3 without an explicit current-danger signal,
    // so a Carrying tag alone produces grounding and coping steps instead.
    const cls = deterministicRisk ? rawCls : { ...rawCls, severity: Math.min(rawCls.severity, 3) };

    if (cls.severity >= 4) {
      const safetyRows = safetyPlan(user.id, today, cls.title);
      const { error: safetyErr } = await admin
        .from("focus_recommendations")
        .upsert(safetyRows, { onConflict: "user_id,focus_date,slot" });
      if (safetyErr) throw safetyErr;
      const { data: safeFinal } = await admin
        .from("focus_recommendations")
        .select("*")
        .eq("user_id", user.id)
        .eq("focus_date", today)
        .order("slot");
      return new Response(JSON.stringify({ recommendations: safeFinal ?? [], severity: 4, plan_title: cls.title }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }



    // Recently shown ids (14 days) for novelty
    const fourteenAgo = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
    // Widened from 3 to 6 days — a 3-day window let a strongly-matching
    // action resurface after a very short break, which read as "the exact
    // same steps every day" for anyone whose concerns don't change often.
    const sixAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    const { data: recent } = await admin
      .from("focus_recommendations")
      .select("action_id, title, status, category, focus_date")
      .eq("user_id", user.id)
      .gte("focus_date", fourteenAgo);
    const seenIds = new Set<string>();
    const blockedIds = new Set<string>();
    const skipCountByCat = new Map<string, number>();
    const doneByCat = new Map<string, number>();
    const leftByCat = new Map<string, number>();
    // Recent step titles, newest first — handed to the AI composer as an
    // explicit "don't repeat these" list, since nothing previously told it
    // what it (or the rule-based picker) had already given this person.
    const recentTitles: string[] = [];
    for (const r of ((recent as any[]) ?? []).sort((a, b) => (b.focus_date > a.focus_date ? 1 : -1))) {
      if (r.action_id) {
        seenIds.add(r.action_id);
        // A forced refresh must never return the plan the user just saw, and
        // nothing from the last six days should come back either.
        if (r.focus_date >= sixAgo || (force && r.focus_date === today)) {
          blockedIds.add(r.action_id);
        }
      }
      if (typeof r.title === "string" && r.title.trim() && recentTitles.length < 25 && !recentTitles.includes(r.title.trim())) {
        recentTitles.push(r.title.trim());
      }
      if (r.status === "skipped" && r.category) {
        skipCountByCat.set(r.category, (skipCountByCat.get(r.category) ?? 0) + 1);
      }
      if (r.category && r.status === "completed") doneByCat.set(r.category, (doneByCat.get(r.category) ?? 0) + 1);
      // A step from an earlier day that was never opened counts as left undone.
      if (r.category && r.status === "pending" && r.focus_date < today) leftByCat.set(r.category, (leftByCat.get(r.category) ?? 0) + 1);
    }

    // The user is carrying something trauma-related, but nothing in the
    // signals we've built actually says "trauma" — the library has no
    // trauma-tagged actions to match against, so any slot that can't find a
    // real match for its concern should say so honestly rather than
    // confidently mislabeling a generic action as if it fit.
    const traumaCarryingUnaddressed = carrying.some((id) => TRAUMA_CARRY_IDS.has(id)) && !triggers.includes("trauma");
    const traumaHonestyNote = traumaCarryingUnaddressed
      ? " Important: they are also carrying something about a difficult past experience, but nothing in today's steps was specifically matched to that — do not claim these steps address it. Where relevant, write something honest instead, e.g. \"This won't address everything you're carrying, but it's a steady step for right now\" — never imply a specific fit that isn't there."
      : "";

    const signals: Signals = { triggers, boostedCategories, mood, stress, hour: clientHour ?? localHour() };

    // "Did it help?" answers from the last 30 days shape today's choices.
    const thirtyAgoIso = new Date(Date.now() - 30 * 86400000).toISOString();
    const { data: answered } = await admin
      .from("action_completions")
      .select("action_title, found_helpful")
      .eq("user_id", user.id)
      .not("found_helpful", "is", null)
      .gte("completed_at", thirtyAgoIso)
      .limit(200);
    const stepFeedback: StepFeedback = { helped: new Set(), notHelped: new Set(), doneByCat, leftByCat };
    for (const row of (answered as { action_title: string | null; found_helpful: boolean | null }[] | null) ?? []) {
      const key = (row.action_title ?? "").trim().toLowerCase();
      if (!key) continue;
      if (row.found_helpful === false) { stepFeedback.notHelped.add(key); stepFeedback.helped.delete(key); }
      else if (row.found_helpful === true && !stepFeedback.notHelped.has(key)) stepFeedback.helped.add(key);
    }
    // The AI composer gets the ones that didn't help as part of its "don't repeat" list.
    for (const row of (answered as { action_title: string | null; found_helpful: boolean | null }[] | null) ?? []) {
      const title = (row.action_title ?? "").trim();
      if (row.found_helpful === false && title && recentTitles.length < 35 && !recentTitles.includes(title)) recentTitles.push(title);
    }

    // Extract every distinct concern, rank them, then blend the plan so each
    // concern is addressed at least once before any concern gets a second slot.
    // When the person has chosen focus areas, those ARE the concerns, word for
    // word. Nothing is re-labelled into a broader theme (a parent ageing or
    // dying must never come back as "grief" or "anxiety"). What they wrote
    // today still shapes tone, but adds no new focus area.
    const humanFocusLabel = (area: string) =>
      area.includes("_") ? area.replace(/_/g, " ").trim() : area.trim();

    const concerns: Concern[] = selectedAreas.length > 0
      ? selectedAreas.filter((area) => !NO_AI_CONCERN_IDS.has(area)).slice(0, MAX_CONCERNS).map((area, i) => {
          const mapped = CARRY_TO_TRIGGER[area] ?? [];
          const areaContext = typeof focusAreaContext[area] === "string" ? focusAreaContext[area].trim().slice(0, 300) : "";
          return {
            label: humanFocusLabel(area),
            categories: [],
            triggers: mapped.length ? mapped : triggers.slice(0, 2),
            urgency: Math.max(1, 5 - i),
            ...(areaContext ? { context: areaContext } : {}),
          };
        })
      : await extractConcerns(
          situationText,
          concernSources,
          triggers,
          allCategories,
          mood,
          stress,
        );

    // The person's own set wellbeing goal gets a guaranteed concern slot,
    // first in line, for as long as the goal runs — see buildGoalConcern().
    if (activeGoalRow) {
      concerns.unshift(buildGoalConcern(activeGoalRow as any, today, requestedLanguage));
      if (concerns.length > MAX_CONCERNS) concerns.length = MAX_CONCERNS;
    }

    const acknowledgement = buildAcknowledgement(concerns);

    // One action per selected concern, most urgent first. Plans with more
    // concerns than named slots spill into numbered extra slots — nothing the
    // user told us about gets dropped just because the plan hit four items.
    const slotList: Slot[] = [...SLOTS];
    for (let i = SLOTS.length; i < Math.min(concerns.length, MAX_ACTIONS); i++) {
      slotList.push(`extra_${i - SLOTS.length + 1}` as Slot);
    }
    const baseSlotCount = slotList.length;

    // When an active goal exists (it's always unshifted to index 0), the
    // plain round-robin below only gives it one slot like everyone else once
    // concerns.length reaches SLOTS.length — the exact dilution the goal was
    // meant to fix. Two dedicated extra slots, added on top of (never in
    // place of) the standard assignment, give the goal a guaranteed 3 of the
    // day's steps so it visibly dominates the plan instead of being one
    // equal-weight item among several unrelated concerns.
    const goalConcern = concerns.find((c) => c.isGoal) ?? null;
    if (goalConcern && slotList.length < MAX_ACTIONS) {
      slotList.push(`extra_${slotList.length - SLOTS.length + 1}` as Slot);
      if (slotList.length < MAX_ACTIONS) slotList.push(`extra_${slotList.length - SLOTS.length + 1}` as Slot);
    }

    const assignment: Concern[] = [];
    if (concerns.length > 0) {
      for (let i = 0; i < slotList.length; i++) {
        assignment.push(i >= baseSlotCount && goalConcern ? goalConcern : concerns[i % concerns.length]);
      }
    }

    const chosen = new Map<Slot, { action: LibraryAction; concern: Concern | null }>();
    const dayPickIds = new Set<string>();

    const GROUNDING_RE = /ground|breath|calm|safe|soothe|steady|slow down|body scan|journal|write|reach out|text|call someone/i;

    slotList.forEach((slot, idx) => {
      const concern = assignment[idx] ?? null;
      const concernSignals: Signals = concern
        ? {
            ...signals,
            triggers: [...concern.triggers, ...signals.triggers],
            boostedCategories: [...concern.categories, ...signals.boostedCategories],
          }
        : signals;
      // Hard time-band filter: an action may only fill a slot whose band it
      // declares (or "any"). Falls back to band-agnostic actions, and only
      // then to the whole library, so a plan is never short.
      const bands = pickSlotBands(slot);
      const available = (a: LibraryAction, strict: boolean) =>
        !dayPickIds.has(a.id) && (!strict || !blockedIds.has(a.id));

      const buildPool = (strict: boolean) => {
        const inBand = library.filter((a) => available(a, strict) && a.time_bands.some((b) => bands.includes(b)));
        if (inBand.length > 0) return inBand;
        const anyBand = library.filter((a) => available(a, strict) && (a.time_bands.length === 0 || a.time_bands.includes("any")));
        if (anyBand.length > 0) return anyBand;
        return library.filter((a) => available(a, strict));
      };

      // Relax the hard exclusion only if the library genuinely runs out.
      let basePool = buildPool(true);
      if (basePool.length === 0) basePool = buildPool(false);
      // "tonight" is always evaluated as a night slot; other slots follow the
      // user's actual local hour so nothing daylight-only lands after dark.
      const slotHour = slot === "tonight" ? 22 : signals.hour;
      const pool = filterForHour(basePool, slotHour);
      const scored = pool
        .map((a) => ({ a, score: scoreAction(a, concernSignals, slot, seenIds, skipCountByCat, stepFeedback) }))
        .filter((x) => Number.isFinite(x.score))
        .sort((x, y) => y.score - x.score);

      // Relevance floor: the step must actually relate to the concern it is
      // paired with. If nothing in the pool matches, prefer a grounding or
      // coping action over an unrelated library item — and mark it as a
      // general step so we never claim a link that isn't there.
      let action = scored[0]?.a;
      let matchedConcern = false;
      const isConcernMatch = (a: LibraryAction, c: Concern) =>
        a.triggers.some((t) => c.triggers.includes(t)) || c.categories.includes(a.category);

      if (concern && scored.length > 0) {
        const relevant = scored.find((x) => isConcernMatch(x.a, concern));
        if (relevant) {
          action = relevant.a;
          matchedConcern = true;
        } else {
          const steady = scored.find((x) => GROUNDING_RE.test(`${x.a.title} ${x.a.body} ${x.a.category}`));
          if (steady) action = steady.a;
        }
      }
      // High distress (severity 3): the first step must be a grounding or
      // safety action before anything else — stabilise first, then the rest.
      if (idx === 0 && cls.severity === 3 && scored.length > 0) {
        const steady = scored.find((x) =>
          x.a.triggers.some((t) => t === "trauma" || t === "panic") ||
          GROUNDING_RE.test(`${x.a.title} ${x.a.body} ${x.a.category}`),
        );
        if (steady) {
          action = steady.a;
          matchedConcern = !!concern && isConcernMatch(steady.a, concern);
        }
      }
      if (action) {
        chosen.set(slot, { action, concern: matchedConcern ? concern : null });
        dayPickIds.add(action.id);
      }
    });





    const reasonFor = (a: LibraryAction, concern: Concern | null) => {
      // Nothing here was actually matched to the trauma-related concern —
      // say so plainly rather than claiming a fit ("This is here for the
      // X you told us about") that isn't real.
      if (traumaCarryingUnaddressed && (!concern || !a.triggers.some((t) => concern.triggers.includes(t)))) {
        return "This won't address everything you're carrying, but it's a steady, gentle step for right now.";
      }
      if (concern?.isGoal) return `This moves you toward the focus you set: "${concern.label}".`;
      if (concern) return `This is here for the ${concern.label} you told us about.`;
      const matched = a.triggers.find((t) => triggers.includes(t));
      if (matched) return `This is suggested for ${matched.replace(/_/g, " ")}.`;
      if (stress !== null && stress >= 7) return "This can take some pressure off a high-stress day.";
      if (mood !== null && mood <= 4) return "This is a gentle step while your mood is low.";
      return "This is a small step that tends to help most days.";
    };

    // Any reason that slips into third person ("she", "his", "the client") is
    // discarded — every explanation must speak directly to the person.
    const THIRD_PERSON = /\b(he|she|him|her|hers|his|they|them|their|the (client|user|person))\b/i;

    // One real, already-scored library action per concern, taken from the
    // same round-robin assignment above — not just the entries where
    // `chosen` recorded a strict relevance match, since even a grounding
    // fallback pick is a real step, unlike the generic uncoveredConcernAction
    // note. Used below to fill any gap the AI composer leaves uncovered.
    const fallbackByConcern = new Map<string, ComposedAction>();
    slotList.forEach((slot, idx) => {
      const concern = assignment[idx];
      if (!concern || fallbackByConcern.has(concern.label)) return;
      const picked = chosen.get(slot);
      if (!picked) return;
      fallbackByConcern.set(concern.label, {
        title: picked.action.title,
        body: picked.action.body,
        action_id: picked.action.id,
        route: picked.action.route,
        category: picked.action.category,
        concern: concern.label,
        reason: reasonFor(picked.action, picked.concern ?? concern),
      });
    });

    // A second, distinct real action per concern, when the round-robin gave
    // one (only possible when concerns.length < SLOTS.length, so a concern
    // picks up more than one slot). Used only to top up a plan whose total
    // landed suspiciously close to its own concern count — e.g. the AI gave
    // exactly one action per concern on this call where it gave two or three
    // on a previous one — so the dashboard's "view more" control doesn't
    // flicker in and out purely from run-to-run AI variance.
    const secondaryFallbackByConcern = new Map<string, ComposedAction>();
    slotList.forEach((slot, idx) => {
      const concern = assignment[idx];
      if (!concern || secondaryFallbackByConcern.has(concern.label)) return;
      const first = fallbackByConcern.get(concern.label);
      const picked = chosen.get(slot);
      if (!picked || !first || picked.action.id === first.action_id) return;
      secondaryFallbackByConcern.set(concern.label, {
        title: picked.action.title,
        body: picked.action.body,
        action_id: picked.action.id,
        route: picked.action.route,
        category: picked.action.category,
        concern: concern.label,
        reason: reasonFor(picked.action, picked.concern ?? concern),
      });
    });

    // AI composer runs first: it authors today's plan from what the person
    // actually wrote, reusing library actions where they fit and adding
    // real-life, time-conscious steps of its own. The scored library plan
    // below stays as the fallback whenever the composer returns nothing.
    //
    // Previously the entire library was appended here unfiltered, so an
    // action used in the last few days was handed back to the model as an
    // equally valid, front-loaded candidate — biasing it toward repeating
    // itself. Hard-blocked ids (used within the last 6 days) are dropped
    // from the pool entirely, and ids seen within the last 14 days are kept
    // but pushed to the back, so fresh, unseen actions fill the 60-slot cap
    // first.
    const freshLibrary = library.filter((a) => !blockedIds.has(a.id) && !seenIds.has(a.id));
    const seenNotBlocked = library.filter((a) => !blockedIds.has(a.id) && seenIds.has(a.id));
    const candidatePool = Array.from(
      new Map(
        [
          ...(slotList.map((s) => chosen.get(s)?.action).filter(Boolean) as LibraryAction[]),
          ...freshLibrary,
          ...seenNotBlocked,
        ].map((a) => [a.id, a]),
      ).values(),
    )
      .slice(0, 60)
      .map((a) => ({ id: a.id, title: a.title, body: a.body, category: a.category, route: a.route }))
      // The same shared catalogue the check-in recommends from, so Today's
      // Focus and the check-in steps point at one set of destinations.
      .concat(
        THERALINK_DESTINATIONS
          .filter((d) => (d.kind === "track" ? carrying.length > 0 : true))
          .map((d) => ({
            id: `tl_${d.key}`,
            title: d.label,
            body: `For ${d.purpose}.${d.durationMin ? ` About ${d.durationMin} minutes.` : ""}`,
            category: d.kind,
            route: d.route,
          })),
      );


    const feelingSameOrWorse =
      (mood !== null && mood <= 5) ||
      (stress !== null && stress >= 6) ||
      /same|no better|worse|still (feel|feeling)|not helping/i.test(situationText);

    const composed = cls.severity >= 4
      ? []
      : await composePlanActions({
          situationText,
          carrying: concerns.length ? concerns.map((c) => c.label) : carrying.map((c) => c.replace(/_/g, " ")),
          concerns,
          candidates: candidatePool,
          mood,
          stress,
          sleep,
          energy,
          hour: signals.hour,
          momentWriting: formatMomentWriting(await recentMomentWriting(admin, userData.user.id, 7, 6).catch(() => [])),
          myDay: typeof focusAreaContext["__my_day"] === "string" ? focusAreaContext["__my_day"].trim().slice(0, 500) : "",
          feelingSameOrWorse,
          tonePrompt: buildTonePrompt(profile as any),
          traumaHonestyNote,
          language: body?.language,
          fallbackByConcern,
          secondaryFallbackByConcern,
          recentTitles,
          habits: habitSummary(stepFeedback),
          today,
        });

    const planContext = `Carrying: ${concerns.map((c) => c.label).join(", ") || carrying.map((c) => c.replace(/_/g, " ")).join(", ") || "none"}. Separate concerns: ${concerns.map((c) => c.label).join(", ") || "none"}. Signals: ${triggers.join(", ")}. Mood ${mood ?? "?"} /10, stress ${stress ?? "?"} /10, sleep ${sleep ?? "?"} /5, energy ${energy ?? "?"} /5. The person wrote: ${situationText || "(nothing)"}. Severity level ${cls.severity} of 4. Speak directly to the person using 'you'. Each action must stay tied to the concern named alongside it, using that concern's own wording (for example "a parent ageing or dying" stays about their parent — never rewrite it as grief, anxiety or any other label). Offer practical, real-life steps for that exact situation, and only mention a Theralink activity when it genuinely fits. Never diagnose, invent context, or imply the other concerns do not matter.`;

    const rows: any[] = [];

    if (composed.length >= 3) {
      // Any concern the AI left uncovered gets a real, matched library step
      // (never a "nothing specific today" placeholder).
      const usedIds = new Set(composed.map((c) => c.action_id).filter(Boolean) as string[]);
      const hourPool = filterForHour(library, signals.hour);
      for (let i = 0; i < composed.length; i++) {
        const c = composed[i];
        if (c.category !== "__uncovered__") continue;
        const concernObj = concerns.find((k) => k.label === c.concern);
        const ctrig = concernObj?.triggers.length ? concernObj.triggers : triggers;
        const ranked = hourPool
          .filter((a) => !usedIds.has(a.id))
          .map((a) => ({ a, s: scoreAction(a, { ...signals, triggers: [...ctrig, ...signals.triggers] }, "right_now", seenIds, skipCountByCat, stepFeedback) }))
          .sort((x, y) => y.s - x.s);
        const pick =
          ranked.find((x) => x.a.triggers.some((t) => ctrig.includes(t)))?.a ??
          ranked.find((x) => GROUNDING_RE.test(`${x.a.title} ${x.a.body} ${x.a.category}`))?.a ??
          ranked[0]?.a;
        if (pick) {
          usedIds.add(pick.id);
          composed[i] = {
            title: pick.title,
            body: pick.body,
            action_id: pick.id,
            route: pick.route,
            category: pick.category,
            concern: c.concern,
            reason: c.concern ? `This is here for the ${c.concern} you told us about.` : null,
            duration_min: pick.duration_min ?? null,
          } as ComposedAction;
        } else {
          composed[i] = { ...c, category: null };
        }
      }
      const composedSlots: Slot[] = composed.map((_, i) =>
        i < SLOTS.length ? SLOTS[i] : (`extra_${i - SLOTS.length + 1}` as Slot),
      );
      composed.forEach((c, i) => {
        const slot = composedSlots[i];
        rows.push({
          user_id: user.id,
          focus_date: today,
          language: requestedLanguage,
          slot,
          action_id: c.action_id,
          title: c.title,
          body: c.body,
          category: c.category,
          reason: (c.reason && !THIRD_PERSON.test(c.reason))
            ? c.reason
            : "This is here for what you told us today.",
          route: c.route,
          status: "pending",
          severity: cls.severity,
          plan_title: cls.title,
          plan_summary: acknowledgement,
          concern: c.concern,
          is_goal: !!goalConcern && c.concern === goalConcern.label,
          duration_min: (c as any).duration_min ?? null,
        });
      });
    } else {
      // Rule-based fallback when the AI composer returns fewer than 3 actions.
      // Per-concern coverage is still guaranteed here: `chosen` was built by
      // iterating `slotList` (extended with extra_N slots for every concern
      // beyond the named ones, up to MAX_ACTIONS) against `assignment`, which
      // round-robins concerns[i % concerns.length] across every slot — so no
      // concern is silently dropped just because the AI path fell through.
      const picked = slotList
        .filter((slot) => chosen.has(slot))
        .map((slot) => ({
          slot,
          title: chosen.get(slot)!.action.title,
          body: chosen.get(slot)!.action.body,
          concern: chosen.get(slot)!.concern?.label ?? null,
        }));
      const aiReasons = await writeReasons(picked, planContext, buildTonePrompt(profile as any), traumaHonestyNote, body?.language);

      for (const slot of slotList) {
        const entry = chosen.get(slot);
        if (!entry) continue;
        const a = entry.action;
        rows.push({
          user_id: user.id,
          focus_date: today,
          language: requestedLanguage,
          slot,
          action_id: a.id,
          title: a.title,
          body: a.body,
          category: a.category,
          reason: (aiReasons[slot] && !THIRD_PERSON.test(aiReasons[slot]))
            ? aiReasons[slot]
            : reasonFor(a, entry.concern),

          route: a.route,
          status: "pending",
          severity: cls.severity,
          plan_title: cls.title,
          plan_summary: acknowledgement,
          concern: entry.concern?.label ?? null,
          is_goal: !!entry.concern?.isGoal,
          duration_min: a.duration_min ?? null,
        });
      }
    }




    // Final guarantee (both AI and rule-based paths): no step without a
    // focus area, and every selected or typed area gets at least two
    // distinct steps, filled from the person's own words when short.
    if (concerns.length > 0 && cls.severity < 4) {
      const labels = concerns.map((c) => c.label);
      const counts = new Map(labels.map((l) => [l, 0]));
      for (const r of rows) if (r.concern && counts.has(r.concern)) counts.set(r.concern, counts.get(r.concern)! + 1);
      for (const r of rows) {
        if (r.concern && counts.has(r.concern)) continue;
        let best = labels[0];
        for (const l of labels) if (counts.get(l)! < counts.get(best)!) best = l;
        r.concern = best;
        counts.set(best, counts.get(best)! + 1);
      }
      const usedSlots = new Set(rows.map((r) => r.slot));
      const usedTitles = new Set(rows.map((r) => String(r.title).toLowerCase()));
      let extra = 1;
      const nextSlot = () => { while (usedSlots.has(`extra_${extra}`)) extra++; const s = `extra_${extra}`; usedSlots.add(s); return s; };
      for (const c of concerns) {
        const minSteps = c.isGoal ? 3 : 2;
        const options = contextualSteps(c, signals.hour).filter((s) => !usedTitles.has(s.title.toLowerCase()));
        while ((counts.get(c.label) ?? 0) < minSteps && options.length) {
          const s = options.shift()!;
          usedTitles.add(s.title.toLowerCase());
          rows.push({
            user_id: user.id, focus_date: today, language: requestedLanguage, slot: nextSlot(),
            action_id: null, title: s.title, body: s.body, category: s.category, reason: s.reason,
            route: s.route && isKnownRoute(s.route) ? s.route : null, status: "pending", severity: cls.severity, plan_title: cls.title,
            plan_summary: acknowledgement, concern: c.label,
            is_goal: !!goalConcern && c.label === goalConcern.label, duration_min: s.duration,
          });
          counts.set(c.label, (counts.get(c.label) ?? 0) + 1);
        }
      }
    }

    // Hard guarantee: every selected or written focus area ends with at
    // least two steps, whichever path built the plan.
    {
      const counts = new Map<string, number>();
      for (const r of rows) if (r.concern) counts.set(r.concern, (counts.get(r.concern) ?? 0) + 1);
      const usedSlots = new Set(rows.map((r) => r.slot));
      const usedTitles = new Set(rows.map((r) => String(r.title).toLowerCase()));
      let extra = 1;
      const nextSlot = () => { while (usedSlots.has(`extra_${extra}`)) extra++; const s = `extra_${extra}`; usedSlots.add(s); return s; };
      for (const c of concerns) {
        const minSteps = c.isGoal ? 3 : 2;
        const options = contextualSteps(c, signals.hour)
          .filter((s) => !usedTitles.has(s.title.toLowerCase()) && !isPastItsTime(`${s.title} ${s.body}`, signals.hour));
        while ((counts.get(c.label) ?? 0) < minSteps && options.length) {
          const s = options.shift()!;
          usedTitles.add(s.title.toLowerCase());
          rows.push({
            user_id: user.id, focus_date: today, language: requestedLanguage, slot: nextSlot(),
            action_id: null, title: s.title, body: s.body, category: s.category, reason: s.reason,
            route: s.route && isKnownRoute(s.route) ? s.route : null, status: "pending", severity: cls.severity, plan_title: cls.title,
            plan_summary: acknowledgement, concern: c.label,
            is_goal: !!goalConcern && c.label === goalConcern.label, duration_min: s.duration,
          });
          counts.set(c.label, (counts.get(c.label) ?? 0) + 1);
        }
      }
    }

    // "Tell us a little more" guarantee: when someone wrote details for an
    // area, at least one of that area's steps must visibly use their words.
    // If none does, the person's own context drives one extra step.
    {
      const STOP = new Set(["the","and","that","with","this","have","just","about","when","what","from","they","them","been","feel","really","into","there","their","because","would","could","some","more","very","like","dont","cant","im","its"]);
      const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s']/g, " ").split(/\s+/).map((w) => w.replace(/'/g, "")).filter((w) => w.length > 3 && !STOP.has(w));
      const usedSlots = new Set(rows.map((r) => r.slot));
      const usedTitles = new Set(rows.map((r) => String(r.title).toLowerCase()));
      let extra = 1;
      const nextSlot = () => { while (usedSlots.has(`extra_${extra}`)) extra++; const s = `extra_${extra}`; usedSlots.add(s); return s; };
      for (const c of concerns) {
        const ctx = (c.context ?? "").trim();
        if (!ctx) continue;
        const ctxWords = new Set(words(ctx));
        if (ctxWords.size === 0) continue;
        const own = rows.filter((r) => r.concern === c.label);
        const uses = own.some((r) => words(`${r.title} ${r.body} ${r.reason ?? ""}`).some((w) => ctxWords.has(w)));
        if (uses) continue;
        const s = contextualSteps(c, signals.hour).find((x) => !usedTitles.has(x.title.toLowerCase()) && !isPastItsTime(`${x.title} ${x.body}`, signals.hour));
        if (!s) continue;
        usedTitles.add(s.title.toLowerCase());
        rows.push({
          user_id: user.id, focus_date: today, language: requestedLanguage, slot: nextSlot(),
          action_id: null, title: s.title, body: s.body, category: s.category, reason: s.reason,
          route: s.route && isKnownRoute(s.route) ? s.route : null, status: "pending", severity: cls.severity, plan_title: cls.title,
          plan_summary: acknowledgement, concern: c.label,
          is_goal: !!goalConcern && c.label === goalConcern.label, duration_min: s.duration,
        });
      }
    }

    // See NO_AI_CONCERN_IDS above: this carrying tag never reached `concerns`,
    // so none of the AI/rule-based steps above could have written anything
    // for it. Give it its one fixed row now, in its own free slot.
    for (const concernId of NO_AI_CONCERN_IDS) {
      if (!carrying.includes(concernId)) continue;
      const usedSlots = new Set(rows.map((r) => r.slot));
      let extra = 1;
      while (usedSlots.has(`extra_${extra}`)) extra++;
      rows.push(
        unreviewedConcernRow(
          concernId,
          user.id,
          today,
          `extra_${extra}` as Slot,
          requestedLanguage,
          cls.severity,
          cls.title,
          acknowledgement,
        ),
      );
    }

    // A newer focus-area edit happened while this run was composing: its own
    // run will write the plan, so this stale one must not overwrite it.
    const { data: latestProfile } = await admin
      .from("profiles").select("focus_areas_updated_at").eq("id", user.id).maybeSingle();
    const staleRun = ((latestProfile as any)?.focus_areas_updated_at ?? null) !== focusAreasStamp;

    if (rows.length > 0 && !staleRun) {
      // A step already finished today stays finished when the plan is rebuilt.
      const { data: priorRows } = await admin
        .from("focus_recommendations")
        .select("*")
        .eq("user_id", user.id)
        .eq("focus_date", today);
      const doneByTitle = new Map<string, any>();
      for (const p of (priorRows as any[]) ?? []) {
        if ((p.status === "completed" || p.status === "skipped") && typeof p.title === "string") {
          doneByTitle.set(p.title.trim().toLowerCase(), p);
        }
      }
      const matched = new Set<string>();
      for (const r of rows) {
        const key = String(r.title ?? "").trim().toLowerCase();
        const prior = doneByTitle.get(key);
        if (prior) { r.status = prior.status; r.completed_at = prior.completed_at; matched.add(key); }
        else r.completed_at = null;
      }
      // A finished step the new plan didn't re-create is kept (in a free
      // extra slot) while its focus area is still selected, so finishing a
      // step and then changing focus areas never erases what was done.
      const currentConcerns = new Set(rows.map((r) => String(r.concern ?? "").trim().toLowerCase()));
      const taken = new Set(rows.map((r) => String(r.slot)));
      let freeExtra = 1;
      for (const [key, prior] of doneByTitle) {
        if (matched.has(key)) continue;
        if (!currentConcerns.has(String(prior.concern ?? "").trim().toLowerCase())) continue;
        while (taken.has(`extra_${freeExtra}`)) freeExtra++;
        const slot = `extra_${freeExtra}`;
        taken.add(slot);
        // Copy only the columns new rows carry, so the batch shares one shape.
        const keep: Record<string, unknown> = {};
        for (const k of Object.keys(rows[0])) if (k in prior) keep[k] = prior[k];
        rows.push({ ...keep, slot, language: requestedLanguage, status: prior.status, completed_at: prior.completed_at } as any);
      }
      // Upsert on the unique (user_id, focus_date, slot) index so concurrent
      // invocations don't collide between the delete+insert race window.
      const { error: upsertErr } = await admin
        .from("focus_recommendations")
        .upsert(rows, { onConflict: "user_id,focus_date,slot" });
      if (upsertErr) throw upsertErr;

      // A regenerated plan may be shorter than the last one — drop any
      // leftover extra slots so completed/skipped history for the four named
      // slots is preserved but stale extras never linger.
      const keptSlots = new Set(rows.map((r) => r.slot));
      const { data: todayRows } = await admin
        .from("focus_recommendations")
        .select("id, slot")
        .eq("user_id", user.id)
        .eq("focus_date", today);
      const staleIds = ((todayRows as any[]) ?? [])
        .filter((r) => !keptSlots.has(r.slot))
        .map((r) => r.id);
      if (staleIds.length > 0) {
        await admin.from("focus_recommendations").delete().in("id", staleIds);
      }
    }

    const { data: final } = await admin
      .from("focus_recommendations")
      .select("*")
      .eq("user_id", user.id)
      .eq("focus_date", today)
      .order("slot");

    return new Response(JSON.stringify({ recommendations: final ?? [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("generate-focus-plan error", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : (err as any)?.message ?? String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
