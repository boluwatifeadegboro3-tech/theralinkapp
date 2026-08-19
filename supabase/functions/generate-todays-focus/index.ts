import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyJwt } from "../_shared/auth.ts";
import { buildTonePrompt } from "../_shared/tone.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/* ------------------------------------------------------------------ */
/* Types + constants                                                    */
/* ------------------------------------------------------------------ */

const ALLOWED_TOOLS = ["moment", "journal", "reflect", "thera_ai", "ritual", "ground", "breathe", "none"] as const;
type Tool = typeof ALLOWED_TOOLS[number];

const TOOL_ROUTE: Record<Tool, string> = {
  moment: "/emergency-calm?start=grounding",
  journal: "/journal/new",
  reflect: "/reflect",
  thera_ai: "/thera",
  ritual: "/ritual/evening",
  ground: "/emergency-calm?start=grounding",
  breathe: "/emergency-calm?start=breathing",
  none: "/journal/new", // safety fallback — never emit a dead row
};

const WHEN_VALUES = ["Right now", "Later today", "Tonight"] as const;
type When = typeof WHEN_VALUES[number];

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

interface Step {
  when: When;
  instruction: string;
  tool: Tool;
  route: string;
}

interface FocusShape {
  theme: string;
  opening_line: string;
  pattern_line?: string;
  steps: Step[];
  continuity_note?: string;
}

interface Completion {
  slot: SlotKey;
  tool_used: string;
  completed_at: string;
  note?: string;
}

type MoodTier = "low" | "mid" | "good" | "none";
type PatternTag = "declining" | "improving" | "consistent" | "absent" | null;
type EnergyTier = "low" | "stable" | "good" | "unknown";
type LifeFrame = "grief" | "burnout" | "anxiety" | "breakup" | "relationship" | "loneliness" | "work" | "generic";

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function clean(s: unknown): string {
  return typeof s === "string" ? s.trim() : "";
}

function normaliseTool(t: unknown): Tool {
  return ALLOWED_TOOLS.includes(t as Tool) ? (t as Tool) : "none";
}

function localDateFromBody(body: any): string {
  const raw = typeof body?.local_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.local_date)
    ? body.local_date
    : null;
  if (raw) return raw;
  return new Date().toISOString().slice(0, 10);
}

function subtractDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - days);
  return dt.toISOString().slice(0, 10);
}

function wordCount(s: string): number {
  return (s.match(/\S+/g) ?? []).length;
}

function normaliseText(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}

/* ------------------------------------------------------------------ */
/* Rule 1 + 4: mood tier + pattern detection                            */
/* ------------------------------------------------------------------ */

function moodTierFromInt(v: number | null | undefined): MoodTier {
  if (typeof v !== "number") return "none";
  if (v <= 4) return "low";
  if (v <= 6) return "mid";
  return "good";
}

function detectPattern(daysMood: Array<{ date: string; mood: number | null }>): PatternTag {
  const withMood = daysMood.filter((d) => typeof d.mood === "number") as Array<{ date: string; mood: number }>;
  if (withMood.length >= 5) {
    // sorted ascending by date (oldest first)
    const asc = [...withMood].sort((a, b) => a.date.localeCompare(b.date));
    let decCount = 0, incCount = 0;
    for (let i = 1; i < asc.length; i++) {
      if (asc[i].mood < asc[i - 1].mood) decCount++;
      else if (asc[i].mood > asc[i - 1].mood) incCount++;
    }
    // Strong trend if net direction covers ~all comparisons
    if (decCount - incCount >= 3) return "declining";
    if (incCount - decCount >= 3) return "improving";
  }
  // Consistency: check-ins on today-1 through today-6 (6 prior days)
  const seenDates = new Set(daysMood.filter((d) => typeof d.mood === "number").map((d) => d.date));
  const consistent = daysMood.length >= 6 && [...seenDates].length >= 6;
  if (consistent) return "consistent";
  // Absent: nothing in last 3 days
  const recent = daysMood.slice(0, 3);
  const anyRecent = recent.some((d) => typeof d.mood === "number");
  if (!anyRecent) return "absent";
  return null;
}

/* ------------------------------------------------------------------ */
/* Rule 1: opening-line banks                                           */
/* ------------------------------------------------------------------ */

const OPENING_BANK: Record<Exclude<MoodTier, "none">, string[]> = {
  low: [
    "Yesterday was heavy. Today doesn't have to fix anything.",
    "Yesterday sounded rough. Let's keep today simple.",
    "You carried a lot yesterday. Today, one thing at a time.",
  ],
  mid: [
    "Yesterday felt steady. Let's build on that today.",
    "Yesterday was mixed. Today, something a little gentler.",
  ],
  good: [
    "Yesterday felt lighter. Let's keep that going.",
    "Something shifted yesterday. Today, carry that forward.",
  ],
};

function openingReferencesYesterday(opening: string): boolean {
  const l = opening.toLowerCase();
  return /(yesterday|this week|last few days|something shifted|you carried|felt lighter|felt steady|felt heavy|been rough|been harder|been shifting|showing up for yourself)/.test(l);
}

/* ------------------------------------------------------------------ */
/* Rule 7: life-context frame detection                                 */
/* ------------------------------------------------------------------ */

function detectFrame(areas: string[], customs: string[]): LifeFrame {
  const hay = [...areas, ...customs].map((s) => String(s).toLowerCase()).join(" ");
  if (/grief|loss|miss(ing)?|bereav|died|passed/.test(hay)) return "grief";
  // Anxiety and overthinking are checked before burnout: "overwhelm" alone was
  // pulling overthinking/anxiety users into a burnout/stress frame.
  if (/anxiet|panic|spiral|overthink|worry|fear|scared|racing|rumina/.test(hay)) return "anxiety";
  if (/burnout|exhaust|drained|overload|overwhelm/.test(hay)) return "burnout";
  if (/breakup|break.?up|divorce|split|ex\b|heartbreak/.test(hay)) return "breakup";
  if (/relationship|partner|marriage|family|conflict/.test(hay)) return "relationship";
  if (/lonely|alone|isolat|disconnect/.test(hay)) return "loneliness";
  if (/work|job|career|boss|deadline|meeting/.test(hay)) return "work";
  return "generic";
}

/* ------------------------------------------------------------------ */
/* Rule 5: energy tier                                                  */
/* ------------------------------------------------------------------ */

function detectEnergy(last3Moods: number[]): EnergyTier {
  if (last3Moods.length === 0) return "unknown";
  const avg = last3Moods.reduce((a, b) => a + b, 0) / last3Moods.length;
  if (avg < 4) return "low";
  if (avg > 7 && last3Moods.length >= 3) return "good";
  return "stable";
}

function wordCapFor(energy: EnergyTier): number {
  if (energy === "low" || energy === "unknown") return 12;
  return 22;
}

/* ------------------------------------------------------------------ */
/* Deterministic step banks (per frame + slot + energy)                 */
/* ------------------------------------------------------------------ */

interface BankStep { instruction: string; tool: Tool; }

const STEP_BANK: Record<LifeFrame, Record<SlotKey, BankStep[]>> = {
  grief: {
    right_now: [
      { instruction: "Name the person or thing you're missing today. One word.", tool: "journal" },
      { instruction: "Take four slow breaths for what you're carrying.", tool: "breathe" },
      { instruction: "Place a hand on your chest for sixty seconds.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Write what you wish they knew about today.", tool: "journal" },
      { instruction: "Talk to Thera about what's been heaviest.", tool: "thera_ai" },
      { instruction: "Let one memory come. Let it stay for a minute.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write one line about how today landed.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Light something soft tonight. Breathe with it.", tool: "breathe" },
    ],
  },
  burnout: {
    right_now: [
      { instruction: "Write the one thing sitting heaviest right now. Just name it.", tool: "journal" },
      { instruction: "Take four slow breaths before you open anything else today.", tool: "breathe" },
      { instruction: "Notice five things you can see. Slowly.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Pick one task to move off your plate today.", tool: "journal" },
      { instruction: "Talk to Thera about what's using the most energy.", tool: "thera_ai" },
      { instruction: "Sit for two minutes with no phone, no plan.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write tomorrow's one thing.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Slow breathing for one minute before sleep.", tool: "breathe" },
    ],
  },
  anxiety: {
    right_now: [
      { instruction: "Take four slow breaths before you open anything else today.", tool: "breathe" },
      { instruction: "Name five things you can see right now.", tool: "ground" },
      { instruction: "Write down the loudest thought. Just the sentence.", tool: "journal" },
    ],
    later_today: [
      { instruction: "When something rises today, let it come for sixty seconds. Then let it go.", tool: "breathe" },
      { instruction: "Write one worry. Then one thing you actually control.", tool: "journal" },
      { instruction: "Talk to Thera about what's spinning.", tool: "thera_ai" },
    ],
    tonight: [
      { instruction: "Reflect on one moment today that felt okay.", tool: "reflect" },
      { instruction: "Wind down with slow breathing before bed.", tool: "ritual" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
    ],
  },
  breakup: {
    right_now: [
      { instruction: "Write one word for how today feels so far.", tool: "journal" },
      { instruction: "Take four slow breaths for what's shifting.", tool: "breathe" },
      { instruction: "Notice where you feel it in your body. Just notice.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Write what you wish someone understood about this week.", tool: "journal" },
      { instruction: "Talk to Thera about the in-between of it.", tool: "thera_ai" },
      { instruction: "Reflect on one thing that's still yours.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write tomorrow's one intention.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Wind down with slow breathing.", tool: "breathe" },
    ],
  },
  relationship: {
    right_now: [
      { instruction: "Write the name of one person on your mind. Add one word for how it feels.", tool: "journal" },
      { instruction: "Four slow breaths for the person you're carrying.", tool: "breathe" },
      { instruction: "Notice five things around you before you reach for your phone.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Talk to Thera about what's unsaid.", tool: "thera_ai" },
      { instruction: "Write one line you wish they could hear.", tool: "journal" },
      { instruction: "Reflect on what you actually need this week.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write tomorrow's one gentle step.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Slow breathing for one minute.", tool: "breathe" },
    ],
  },
  loneliness: {
    right_now: [
      { instruction: "Write one line about how today feels being alone.", tool: "journal" },
      { instruction: "Four slow breaths, hand on chest.", tool: "breathe" },
      { instruction: "Name three things you can hear around you.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Talk to Thera. You don't have to have it figured out.", tool: "thera_ai" },
      { instruction: "Write what you'd want someone to say to you today.", tool: "journal" },
      { instruction: "Reflect on one moment today you were seen.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write one small kindness for tomorrow.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Slow breathing before sleep.", tool: "breathe" },
    ],
  },
  work: {
    right_now: [
      { instruction: "Write the one work thing sitting heaviest. Just the name of it.", tool: "journal" },
      { instruction: "Four slow breaths before you open anything else.", tool: "breathe" },
      { instruction: "Name five things you can see. Slowly.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Pick one task to move off your plate today.", tool: "journal" },
      { instruction: "Talk to Thera about the pressure.", tool: "thera_ai" },
      { instruction: "Step outside for two minutes without your phone.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write tomorrow's one thing.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Slow breathing for one minute.", tool: "breathe" },
    ],
  },
  generic: {
    right_now: [
      { instruction: "Write one word that describes today so far. Just one.", tool: "journal" },
      { instruction: "Take four slow breaths before you open anything else today.", tool: "breathe" },
      { instruction: "Name five things you can see right now.", tool: "ground" },
    ],
    later_today: [
      { instruction: "Talk to Thera about what's on your mind.", tool: "thera_ai" },
      { instruction: "Write one line about what today needs.", tool: "journal" },
      { instruction: "Reflect on one small moment that felt okay.", tool: "reflect" },
    ],
    tonight: [
      { instruction: "Before bed, write tomorrow's one thing.", tool: "reflect" },
      { instruction: "Put your phone down at 9pm. Just for an hour.", tool: "ritual" },
      { instruction: "Slow breathing before sleep.", tool: "breathe" },
    ],
  },
};

const LOW_ENERGY_MICRO: Record<LifeFrame, BankStep[]> = {
  grief: [
    { instruction: "Say their name out loud once.", tool: "reflect" },
    { instruction: "One breath. That's enough.", tool: "breathe" },
    { instruction: "Write one word for today.", tool: "journal" },
  ],
  burnout: [
    { instruction: "One breath. That's enough.", tool: "breathe" },
    { instruction: "Write one word for today.", tool: "journal" },
    { instruction: "Close your eyes for ten seconds.", tool: "ground" },
  ],
  anxiety: [
    { instruction: "One long exhale.", tool: "breathe" },
    { instruction: "Name one thing you can hear.", tool: "ground" },
    { instruction: "Write one word for today.", tool: "journal" },
  ],
  breakup: [
    { instruction: "Write one word for today.", tool: "journal" },
    { instruction: "One breath. That's enough.", tool: "breathe" },
    { instruction: "Hand on chest for ten seconds.", tool: "ground" },
  ],
  relationship: [
    { instruction: "Write one word for today.", tool: "journal" },
    { instruction: "One long exhale.", tool: "breathe" },
    { instruction: "Name one thing you can see.", tool: "ground" },
  ],
  loneliness: [
    { instruction: "Write one word for today.", tool: "journal" },
    { instruction: "One breath, hand on chest.", tool: "breathe" },
    { instruction: "Say your own name softly.", tool: "reflect" },
  ],
  work: [
    { instruction: "Close your laptop for one minute.", tool: "ground" },
    { instruction: "One long exhale.", tool: "breathe" },
    { instruction: "Write one word for today.", tool: "journal" },
  ],
  generic: [
    { instruction: "Write one word for today.", tool: "journal" },
    { instruction: "One breath. That's enough.", tool: "breathe" },
    { instruction: "Close your eyes for ten seconds.", tool: "ground" },
  ],
};

/* ------------------------------------------------------------------ */
/* Instruction-level tool coercion (drift guard)                        */
/* ------------------------------------------------------------------ */

function coerceToolFromInstruction(instruction: string, tool: Tool): Tool {
  const t = instruction.toLowerCase();
  if (/\b(breath|inhale|exhale|breathe|breathing)\b/.test(t)) return "breathe";
  if (/\b(5-?4-?3-?2-?1|five senses|grounding|ground yourself|name (five|three|two).*(see|hear))\b/.test(t)) return "ground";
  if (/\b(write|journal|note it down|jot)\b/.test(t)) return "journal";
  if (/\b(reflect|reflection)\b/.test(t)) return "reflect";
  if (/\b(thera|talk it through|tell thera|chat)\b/.test(t)) return "thera_ai";
  if (/\b(tonight|wind ?down|before bed|put your phone down|9 ?pm|10 ?pm)\b/.test(t)) {
    if (tool === "none" || tool === "moment") return "ritual";
  }
  if (tool === "none") return "journal";
  return tool;
}

function pickBankStep(
  frame: LifeFrame,
  slot: SlotKey,
  energy: EnergyTier,
  avoidInstructions: Set<string>,
  avoidTools: Set<Tool>,
): BankStep {
  if (energy === "low" || energy === "unknown") {
    const pool = LOW_ENERGY_MICRO[frame];
    const fresh = pool.find((s) => !avoidInstructions.has(normaliseText(s.instruction)) && !avoidTools.has(s.tool));
    return fresh ?? pool[0];
  }
  const pool = STEP_BANK[frame][slot];
  const fresh = pool.find((s) => !avoidInstructions.has(normaliseText(s.instruction)) && !avoidTools.has(s.tool));
  return fresh ?? pool.find((s) => !avoidInstructions.has(normaliseText(s.instruction))) ?? pool[0];
}

/* ------------------------------------------------------------------ */
/* Opening-line sanitiser + banned templates                            */
/* ------------------------------------------------------------------ */

const BANNED_OPENING_PATTERNS: RegExp[] = [
  /has been with you/i,
  /has been part of your/i,
  /^because\s+[a-z]/,
  /\bi am\b/i,
  /\bi'?m\b/i,
];

function sanitiseOpening(opening: string): string {
  let s = opening.replace(/\s+/g, " ").trim();
  if (s.length > 0) s = s[0].toUpperCase() + s.slice(1);
  s = s.replace(/\bi\b/g, "I");
  return s;
}

function isBadOpening(opening: string, customAreas: string[]): boolean {
  if (!opening) return true;
  if (BANNED_OPENING_PATTERNS.some((rx) => rx.test(opening))) return true;
  const low = opening.toLowerCase();
  for (const c of customAreas) {
    const t = String(c || "").trim().toLowerCase();
    if (t.length >= 6 && low.includes(t)) return true;
  }
  const first = opening.trimStart()[0];
  if (!first || first !== first.toUpperCase()) return true;
  return false;
}

/* ------------------------------------------------------------------ */
/* Validation                                                            */
/* ------------------------------------------------------------------ */

function validateFocus(raw: any, customAreas: string[] = [], wordCap: number): FocusShape | null {
  if (!raw || typeof raw !== "object") return null;
  const theme = clean(raw.theme);
  const opening = sanitiseOpening(clean(raw.opening_line ?? raw.opening));
  const stepsRaw = Array.isArray(raw.steps) ? raw.steps : [];
  if (!theme || !opening || stepsRaw.length !== 3) return null;
  if (isBadOpening(opening, customAreas)) return null;
  const steps: Step[] = stepsRaw.map((s: any, i: number): Step => {
    let tool = normaliseTool(s?.tool);
    const instruction = clean(s?.instruction).slice(0, 220);
    tool = coerceToolFromInstruction(instruction, tool);
    return { when: WHEN_VALUES[i], instruction, tool, route: TOOL_ROUTE[tool] };
  });
  if (steps.some((s) => !s.instruction)) return null;
  // Enforce word cap per tier
  if (steps.some((s) => wordCount(s.instruction) > wordCap)) return null;
  const continuity = clean(raw.continuity_note).slice(0, 90);
  const pattern_line = clean(raw.pattern_line).slice(0, 140);
  return {
    theme: theme.slice(0, 80),
    opening_line: opening.slice(0, 200),
    pattern_line: pattern_line || undefined,
    steps,
    continuity_note: continuity || undefined,
  };
}

/* ------------------------------------------------------------------ */
/* Deterministic mutation to satisfy diversity + framing                */
/* ------------------------------------------------------------------ */

function enforceDiversity(
  focus: FocusShape,
  frame: LifeFrame,
  energy: EnergyTier,
  last7Instructions: Set<string>,
  recentThemes: Set<string>,
  recentOpenings: Set<string>,
  yesterdayTools: Tool[],
): FocusShape {
  const next = { ...focus, steps: [...focus.steps] };

  // theme
  if (recentThemes.has(next.theme.toLowerCase())) {
    next.theme = `${next.theme} — today`;
  }

  // opening
  if (recentOpenings.has(normaliseText(next.opening_line))) {
    // Force via bank later — signal that opening is stale
    next.opening_line = `${next.opening_line} Let's shift the tone today.`;
  }

  // step tools not identical to yesterday's triple
  const sameTriple = yesterdayTools.length === 3 &&
    yesterdayTools.every((t, i) => t === next.steps[i]?.tool);

  const usedInstr = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const s = next.steps[i];
    const key = normaliseText(s.instruction);
    const slot = WHEN_TO_SLOT[s.when];
    const repeated7 = last7Instructions.has(key);
    const dupToday = usedInstr.has(key);
    const needsTrioSwap = sameTriple && i > 0; // swap 2nd/3rd tools if identical trio
    if (repeated7 || dupToday || needsTrioSwap) {
      const avoidTools = needsTrioSwap ? new Set<Tool>([yesterdayTools[i], next.steps[i].tool]) : new Set<Tool>();
      const pick = pickBankStep(frame, slot, energy, last7Instructions, avoidTools);
      next.steps[i] = {
        when: s.when,
        instruction: pick.instruction,
        tool: pick.tool,
        route: TOOL_ROUTE[pick.tool],
      };
    }
    usedInstr.add(normaliseText(next.steps[i].instruction));
  }

  // Word cap per tier
  const cap = wordCapFor(energy);
  for (let i = 0; i < 3; i++) {
    if (wordCount(next.steps[i].instruction) > cap) {
      const slot = WHEN_TO_SLOT[next.steps[i].when];
      const pick = pickBankStep(frame, slot, energy, last7Instructions, new Set());
      next.steps[i] = {
        when: next.steps[i].when,
        instruction: pick.instruction,
        tool: pick.tool,
        route: TOOL_ROUTE[pick.tool],
      };
    }
  }

  return next;
}

/* ------------------------------------------------------------------ */
/* Full deterministic fallback (frame + energy aware)                   */
/* ------------------------------------------------------------------ */

function buildFallback(
  frame: LifeFrame,
  energy: EnergyTier,
  moodTier: MoodTier,
  patternTag: PatternTag,
  streak: number,
  yesterdayCompletedAll: boolean,
): FocusShape {
  const themeByFrame: Record<LifeFrame, string> = {
    grief: "Carrying grief gently",
    burnout: "Letting today be a little smaller",
    anxiety: "Slowing the spiral",
    breakup: "Holding the in-between",
    relationship: "Holding what's relational",
    loneliness: "Being with yourself today",
    work: "Lowering the load",
    generic: "Coming back to yourself today",
  };

  let opening = buildOpeningLine(moodTier, patternTag, frame);
  if (streak >= 5) opening = `${opening} You've been showing up for yourself this week. That matters more than it sounds.`;
  else if (yesterdayCompletedAll && moodTier === "none") opening = "Yesterday's focus is done. Here's today's.";

  const bank = STEP_BANK[frame];
  const stepsRaw: BankStep[] = energy === "low" || energy === "unknown"
    ? [
        LOW_ENERGY_MICRO[frame][0],
        LOW_ENERGY_MICRO[frame][1] ?? LOW_ENERGY_MICRO[frame][0],
        LOW_ENERGY_MICRO[frame][2] ?? LOW_ENERGY_MICRO[frame][0],
      ]
    : [bank.right_now[0], bank.later_today[0], bank.tonight[0]];

  return {
    theme: themeByFrame[frame],
    opening_line: opening,
    steps: WHEN_VALUES.map((when, i) => ({
      when,
      instruction: stepsRaw[i].instruction,
      tool: stepsRaw[i].tool,
      route: TOOL_ROUTE[stepsRaw[i].tool],
    })),
  };
}

function buildOpeningLine(moodTier: MoodTier, pattern: PatternTag, frame: LifeFrame): string {
  if (moodTier !== "none") {
    const bank = OPENING_BANK[moodTier];
    return bank[Math.floor(Math.random() * bank.length)];
  }
  if (pattern === "declining") return "This week has been harder than the last few. Today's plan is gentler.";
  if (pattern === "improving") return "Something has been shifting this week. Let's keep moving in that direction.";
  if (pattern === "consistent") return "You've been showing up for yourself this week. That matters more than it sounds.";
  // absent or null — life_context fallback
  const frameLine: Record<LifeFrame, string> = {
    grief: "Grief doesn't keep a schedule. Today, let it sit beside you without arguing with it.",
    burnout: "You've been carrying a lot. Today's job is to put one thing down.",
    anxiety: "Your mind has been moving fast lately. Today, you get to slow it down by one notch.",
    breakup: "The in-between takes real energy. Today, be a little gentler with yourself.",
    relationship: "The people in your life take up real space. Today, give that space a name.",
    loneliness: "Being with yourself takes practice. Today, let it be enough.",
    work: "The load has been real this week. Today, you get to lower it by one notch.",
    generic: "Today, you don't have to solve anything. Just be where you are.",
  };
  return frameLine[frame];
}

/* ------------------------------------------------------------------ */
/* Main handler                                                          */
/* ------------------------------------------------------------------ */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "").trim();
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    const user = userData?.user;
    if (userError || !user?.id) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }



    let body: any = {};
    try { body = await req.json(); } catch { /* ignore */ }
    const force = body?.force === true;
    const preserveHeader = body?.preserve_header === true;
    const preserveCompleted = body?.preserve_completed !== false;
    const bodyLifeExperiences: string[] | null = Array.isArray(body?.life_experiences)
      ? body.life_experiences.map((v: unknown) => String(v).trim()).filter(Boolean).slice(0, 20)
      : null;
    const bodyCustomFocusAreas: string[] | null = Array.isArray(body?.custom_focus_areas)
      ? body.custom_focus_areas.map((v: unknown) => String(v).trim()).filter(Boolean).slice(0, 5)
      : null;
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
    const yesterday = subtractDays(today, 1);

    const admin = createClient(SUPABASE_URL, SERVICE);

    const { data: profile } = await admin
      .from("profiles")
      .select("nickname,life_experiences,custom_focus_areas,focus_areas_updated_at,onboarding_goals,tone_preferences,pronouns")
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

    // Recent check-in (last 24h) — refiner for tone/steps.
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
    const checkinChanged = recentCheckinAt > 0 && recentCheckinAt > cachedAt;

    // Merge completions
    const existingCompletionsRaw = Array.isArray((existing as any)?.completions)
      ? ((existing as any).completions as any[]) : [];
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

    const shouldRegenerate =
      force || focusAreasChangedToday || checkinChanged || (hasNewCompletions && !allSlotsDone);

    if (existing && existing.steps && !shouldRegenerate) {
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

    // History — last 7 days of focuses (anti-repetition + streak + yesterday-completed)
    const { data: history } = await admin
      .from("daily_focus")
      .select("focus_date,theme,opening_line,steps,completions")
      .eq("user_id", user.id)
      .neq("focus_date", today)
      .order("focus_date", { ascending: false })
      .limit(7);
    const historyRows = history ?? [];

    const recentFocuses = historyRows.map((h: any) => ({
      date: h.focus_date,
      theme: h.theme ?? "",
      opening_line: h.opening_line ?? "",
      step_tools: Array.isArray(h.steps) ? h.steps.map((s: any) => normaliseTool(s?.tool)) : [],
      step_instructions: Array.isArray(h.steps) ? h.steps.map((s: any) => s?.instruction ?? "") : [],
      completed_slots: Array.isArray(h.completions) ? h.completions.map((c: any) => c?.slot).filter(Boolean) : [],
    }));

    // Streak of prior consecutive fully-completed days.
    let streak = 0;
    {
      let cursor = yesterday;
      for (const row of recentFocuses) {
        if (row.date !== cursor) break;
        if (row.completed_slots.length >= 3) {
          streak++;
          cursor = subtractDays(cursor, 1);
        } else break;
      }
    }
    const yesterdayRow = recentFocuses.find((r) => r.date === yesterday) ?? null;
    const yesterdayCompletedAll = !!yesterdayRow && yesterdayRow.completed_slots.length >= 3;

    // Check-ins — last 7 days for mood tier + pattern.
    const since14 = new Date(Date.now() - 14 * 86400000).toISOString();
    const { data: ciData } = await admin
      .from("check_ins")
      .select("mood_int,stress_int,feeling_tags,created_at")
      .eq("user_id", user.id)
      .gte("created_at", since14)
      .order("created_at", { ascending: false })
      .limit(40);
    const ci = ciData ?? [];
    const last7 = ci.filter((c: any) => new Date(c.created_at).getTime() >= Date.now() - 7 * 86400000);
    const moodVals = last7.map((c: any) => c.mood_int).filter((n: any) => typeof n === "number") as number[];
    const stressVals = last7.map((c: any) => c.stress_int).filter((n: any) => typeof n === "number") as number[];
    const avgMood = moodVals.length ? Math.round((moodVals.reduce((a, b) => a + b, 0) / moodVals.length) * 10) / 10 : null;
    const avgStress = stressVals.length ? Math.round((stressVals.reduce((a, b) => a + b, 0) / stressVals.length) * 10) / 10 : null;

    // Yesterday mood: pick the newest check-in whose local date === yesterday.
    let yesterdayMood: number | null = null;
    for (const c of ci) {
      const d = new Date(c.created_at).toISOString().slice(0, 10);
      if (d === yesterday && typeof (c as any).mood_int === "number") {
        yesterdayMood = (c as any).mood_int;
        break;
      }
    }
    const moodTier: MoodTier = moodTierFromInt(yesterdayMood);

    // Pattern signal — collect one mood per prior calendar day (last 7).
    const perDay: Array<{ date: string; mood: number | null }> = [];
    {
      const seen = new Set<string>();
      for (const c of ci) {
        const d = new Date(c.created_at).toISOString().slice(0, 10);
        if (seen.has(d)) continue;
        seen.add(d);
        perDay.push({ date: d, mood: typeof (c as any).mood_int === "number" ? (c as any).mood_int : null });
        if (perDay.length >= 7) break;
      }
    }
    const patternTag: PatternTag = detectPattern(perDay);

    // Last-3-day moods for energy tier.
    const last3Moods = perDay.slice(0, 3).map((d) => d.mood).filter((v): v is number => typeof v === "number");
    const energyTier: EnergyTier = detectEnergy(last3Moods);

    const tagFreq = new Map<string, number>();
    for (const c of last7) {
      for (const t of c.feeling_tags || []) tagFreq.set(String(t).toLowerCase(), (tagFreq.get(String(t).toLowerCase()) || 0) + 1);
    }
    const topTags = [...tagFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k);

    // Life context frame.
    const lifeExperiences: string[] = [];
    const le = bodyLifeExperiences ?? profile?.life_experiences;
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
    const customAreas = bodyCustomFocusAreas ?? ((profile?.custom_focus_areas as string[] | null) ?? []);
    const focusAreas = bodyLifeExperiences
      ? [...new Set(lifeExperiences)]
      : [...new Set([...lifeExperiences, ...onboardingGoals])];
    const frame: LifeFrame = detectFrame(focusAreas, customAreas);

    // Thera memory + intelligence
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
      kind: f.kind, scope: f.scope, subject: f.subject, detail: f.detail,
      certainty: f.certainty, importance: f.importance, mention_count: f.mention_count, pinned: !!f.user_pinned,
    }));
    const { data: intelligence } = await admin
      .from("user_intelligence_profile")
      .select("mood_trend_14d,stress_trend_14d,sleep_trend_14d,anxiety_triggers,frequent_people,top_worries,recent_wins,preferred_coping,energy_pattern,struggle_windows,thrives_when,drains_when,signal_count")
      .eq("user_id", user.id)
      .maybeSingle();

    // ── Build prompt context ──────────────────────────────────────────
    const hasEnoughHistory = recentFocuses.length >= 3;
    const cap = wordCapFor(energyTier);

    // Exclude the last ~10 days of themes/openings so consecutive days feel
    // genuinely distinct rather than reworded repeats (spec: ~10, not 3).
    const recentThemes = new Set(recentFocuses.slice(0, 10).map((r) => r.theme.toLowerCase()));
    const recentOpenings = new Set(recentFocuses.slice(0, 10).map((r) => normaliseText(r.opening_line)));
    const last7Instructions = new Set<string>();
    for (const r of recentFocuses) for (const i of r.step_instructions) if (i) last7Instructions.add(normaliseText(i));
    const yesterdayTools = (recentFocuses[0]?.step_tools ?? []) as Tool[];

    let focus: FocusShape | null = null;

    if (LOVABLE_API_KEY) {
      const openingBankSerialised = JSON.stringify(OPENING_BANK);
      const fallbackOpeningLine = buildOpeningLine("none", patternTag, frame);
      const streakLine = streak >= 5 ? "You've been showing up for yourself this week. That matters more than it sounds." : null;
      const yesterdayDoneLine = (yesterdayCompletedAll && moodTier === "none")
        ? "Yesterday's focus is done. Here's today's." : null;

      const system = `You are the daily focus engine of Theralink, a clinical mental-health companion app. Every calendar day you generate ONE focus for the user. It must feel personal to what they are carrying.

CORE CONTRACT:
- Three steps: "Right now", "Later today", "Tonight".
- Every step is a direct imperative. SHORT. SPECIFIC. DOABLE. Under ${cap} words.
- NEVER "you might want to", "consider", "could try", "or you could", "perhaps", "maybe". No suggestion language.
- One action per step.
- Every step MUST route to a real Theralink tool. tool = one of: journal | breathe | ground | reflect | thera_ai | ritual | moment. NEVER "none".

RULE 1 — OPENING LINE. Reference yesterday or the week's pattern.
- yesterday_signal.tier = "${moodTier}". pattern = "${patternTag ?? "null"}".
- If tier is "low", "mid", or "good": pick or lightly vary one line from the corresponding bank:
${openingBankSerialised}
- If tier is "none" but pattern is present, use a pattern line (see RULE 4).
- If tier is "none" and no pattern, fallback: "${fallbackOpeningLine}"
- NEVER invent a generic "Today is a good day" opener. NEVER echo user's raw custom_focus_areas text.
- Second person only. No first person. Under 24 words.
${streakLine ? `- STREAK: append this exact line to opening_line: "${streakLine}"` : ""}
${yesterdayDoneLine ? `- YESTERDAY DONE: use this as the opening: "${yesterdayDoneLine}"` : ""}

RULE 2 — EVERY STEP ROUTES TO A REAL TOOL.
Routing (tool → destination the user actually lands on):
- journal → opens the journal editor (route: /journal/new)
- breathe → opens the 60-second breathing Moment (route: /emergency-calm?start=breathing)
- ground → opens the 5-4-3-2-1 grounding Moment (route: /emergency-calm?start=grounding)
- reflect → opens Reflection Mode (route: /reflect)
- thera_ai → opens Thera AI (route: /thera)
- ritual → opens Evening wind-down (route: /ritual/evening)
- moment → generic somatic reset (route: /emergency-calm?start=grounding)
Match the tool to the verb. Writing → journal. Breath → breathe. Sensory grounding → ground. Talking through → thera_ai. Wind-down → ritual.

RULE 3 — DIVERSITY.
Do not repeat any of the following within this generation: opening line themes, step-type triples, or specific instructions used recently. Every day must feel genuinely different.
${hasEnoughHistory ? `- Primary theme must differ from these last 10 days: ${[...recentThemes].map((t) => `"${t}"`).join(", ")}
- Do NOT use the same trio of step tools as yesterday: ${JSON.stringify(yesterdayTools)}
- Opening must differ from these last 10: ${[...recentOpenings].slice(0, 10).map((t) => `"${t}"`).join(", ")}
- Do NOT repeat any of these instructions (last 7 days): ${[...last7Instructions].slice(0, 15).map((t) => `"${t}"`).join(", ")}` : "- Diversity rules skipped (fewer than 3 days of history)."}

RULE 4 — PATTERN LINES.
- pattern = "declining": you may use "This week has been harder than the last few. Today's plan is gentler." in opening or pattern_line.
- pattern = "improving": you may use "Something has been shifting this week. Let's keep moving in that direction."
- pattern = "consistent": you may use "You've been showing up for yourself this week. That matters more than it sounds."
- pattern = "absent" or null: NEVER reference absence. Generate from life_context and history only.

RULE 5 — ENERGY MATCH. energy_tier = "${energyTier}".
- "low" or "unknown": micro steps, 1–2 minutes MAX. Instructions under 12 words. Prefer breathe/ground/one-word journal. No multi-step exercises.
- "stable": normal 22-word imperatives.
- "good": slightly expansive; may surface a Moment the user hasn't used yet.

RULE 6 — WINS WITHOUT GAMIFICATION.
No numbers. No "Day N". No "streak". No fitness-app language.

RULE 7 — LIFE CONTEXT LOCK. life_context_frame = "${frame}".
Every step must be consistent with this frame. A grief user must never receive a burnout step. An anxiety user must never receive a grief step. Life context is always the frame.

OUTPUT. STRICT JSON ONLY:
{
  "theme": "short title in the user's language of carrying (≤8 words)",
  "opening_line": "ONE second-person sentence referencing yesterday or this week (≤24 words)",
  "pattern_line": "optional single line if pattern applies, else empty string (≤90 chars)",
  "continuity_note": "optional single line ≤90 chars connecting to yesterday, or empty string",
  "steps": [
    { "when": "Right now",   "instruction": "imperative", "tool": "journal|breathe|ground|reflect|thera_ai|ritual|moment", "route": "matching route" },
    { "when": "Later today", "instruction": "imperative", "tool": "...", "route": "..." },
    { "when": "Tonight",     "instruction": "imperative", "tool": "...", "route": "..." }
  ]
}`;

      const carryingSummary = [
        ...focusAreas.map((s) => String(s).replace(/_/g, " ")),
        ...customAreas.map((s) => `custom: ${String(s)}`),
      ].slice(0, 12);

      const alreadyDone = mergedCompletions.map((c) => ({
        slot: c.slot, tool_used: c.tool_used, note: c.note ?? null,
      }));

      const ctx = {
        today,
        yesterday,
        nickname: profile?.nickname ?? null,
        life_context_frame: frame,
        focus_areas: focusAreas,
        custom_focus_areas: customAreas,
        carrying_summary: carryingSummary,
        yesterday_signal: {
          date: yesterday,
          mood_int: yesterdayMood,
          tier: moodTier,
        },
        pattern_signal: patternTag,
        energy_tier: energyTier,
        streak_days_completed: streak,
        yesterday_all_completed: yesterdayCompletedAll,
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
          one_sentence: (recentCheckin.one_sentence ?? "").slice(0, 240),
          free_text: (recentCheckin.free_text ?? "").slice(0, 600),
          feeling_tags: recentCheckin.feeling_tags ?? [],
        } : null,
        recent_focuses: recentFocuses.slice(0, 7).map((r) => ({
          date: r.date, theme: r.theme, opening_line: r.opening_line,
          step_tools: r.step_tools, step_instructions: r.step_instructions,
        })),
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
              { role: "system", content: system + buildTonePrompt(profile as any) },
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
          return validateFocus(parsed, customAreas, cap);
        } catch {
          return null;
        }
      };

      focus = await callModel();

      // Retry once if opening doesn't reference yesterday when a tier exists.
      if (focus && moodTier !== "none" && !openingReferencesYesterday(focus.opening_line)) {
        const retry = await callModel("Your previous opening_line did not reference yesterday. Pick a line from the OPENING_BANK matching yesterday_signal.tier, or lightly vary one. Rewrite now.");
        if (retry) focus = retry;
      }

      // Retry once for diversity/frame if violated.
      if (focus && hasEnoughHistory) {
        const violatesTheme = recentThemes.has(focus.theme.toLowerCase());
        const violatesOpening = recentOpenings.has(normaliseText(focus.opening_line));
        const violatesTools = yesterdayTools.length === 3 && JSON.stringify(focus.steps.map((s) => s.tool)) === JSON.stringify(yesterdayTools);
        const violatesInstr = focus.steps.some((s) => last7Instructions.has(normaliseText(s.instruction)));
        if (violatesTheme || violatesOpening || violatesTools || violatesInstr) {
          const retry = await callModel("Your previous draft violated 7-day diversity. Pick a different theme, different tool mix, and different instructions than the last 7 days. Same life_context_frame.");
          if (retry) focus = retry;
        }
      }
    }

    // Deterministic fallback if the model produced nothing.
    if (!focus) focus = buildFallback(frame, energyTier, moodTier, patternTag, streak, yesterdayCompletedAll);

    // Deterministic post-processing: diversity + frame + energy caps.
    focus = enforceDiversity(focus, frame, energyTier, last7Instructions, recentThemes, recentOpenings, yesterdayTools);

    // Opening safety: if tier requires it and still missing, prepend the bank line.
    if (moodTier !== "none" && !openingReferencesYesterday(focus.opening_line)) {
      const bank = OPENING_BANK[moodTier];
      const line = bank[Math.floor(Math.random() * bank.length)];
      focus.opening_line = line;
    }
    // Streak / yesterday-done overlay
    if (streak >= 5 && !/showing up for yourself this week/i.test(focus.opening_line)) {
      focus.opening_line = `${focus.opening_line} You've been showing up for yourself this week. That matters more than it sounds.`;
    } else if (yesterdayCompletedAll && moodTier === "none" && !/Yesterday's focus is done/i.test(focus.opening_line)) {
      focus.opening_line = "Yesterday's focus is done. Here's today's.";
    }

    // preserve_header keeps yesterday's-just-set theme + opening_line
    const effectiveTheme = (preserveHeader && existing?.theme) ? existing.theme : focus.theme;
    const effectiveOpening = (preserveHeader && existing?.opening_line) ? existing.opening_line : focus.opening_line;

    // Merge steps: preserve completed slots' original copy.
    const existingStepsArr: Step[] = Array.isArray((existing as any)?.steps)
      ? ((existing as any).steps as Step[]) : [];
    const completedSlotSet = new Set(mergedCompletions.map((c) => c.slot));
    const mergedSteps: Step[] = WHEN_VALUES.map((when, i) => {
      const slot = WHEN_TO_SLOT[when];
      if (preserveCompleted && completedSlotSet.has(slot) && existingStepsArr[i]?.instruction) {
        const s = existingStepsArr[i];
        const tool = coerceToolFromInstruction(s.instruction, normaliseTool(s.tool));
        return { when, instruction: s.instruction, tool, route: TOOL_ROUTE[tool] };
      }
      return focus!.steps[i];
    });

    // Carry context stored server-side.
    const storedCarryContext = {
      yesterday_theme: recentFocuses[0]?.theme ?? null,
      yesterday_completed_slots: recentFocuses[0]?.completed_slots ?? [],
      last_3_days_themes: recentFocuses.slice(0, 3).map((r) => r.theme).filter(Boolean),
      continuity_note: focus.continuity_note ?? null,
      pattern: patternTag,
      energy_tier: energyTier,
      life_context_frame: frame,
      yesterday_mood_int: yesterdayMood,
      streak_days_completed: streak,
    };

    const insertPayload: any = {
      user_id: user.id,
      focus_date: today,
      theme: effectiveTheme,
      opening_line: effectiveOpening,
      steps: mergedSteps as any,
      completions: mergedCompletions as any,
      carry_context: storedCarryContext as any,
      // Legacy columns
      anchor: effectiveOpening,
      extension: mergedSteps[0]?.instruction ?? "",
      title: effectiveTheme,
      prompt: mergedSteps[0]?.instruction ?? "",
      cta_label: mergedSteps[0]?.instruction ? "Start now" : "",
      cta_route: mergedSteps[0]?.route ?? "/journal/new",
      category: "self_compassion",
      source: LOVABLE_API_KEY ? "ai_v4" : "fallback_v4",
    };

    // Some deployments have a pattern_line column; try to set it, ignore if missing.
    if (focus.pattern_line) (insertPayload as any).pattern_line = focus.pattern_line;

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

    // Attach pattern_line into the response even if not persisted as a column.
    if (saved && focus.pattern_line && !(saved as any).pattern_line) {
      (saved as any).pattern_line = focus.pattern_line;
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
