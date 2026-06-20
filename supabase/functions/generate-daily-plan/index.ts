// Generates a personalized daily focus for the signed-in user.
// Deterministic journey selection based on mood, stress, feeling tags,
// spiral history, and focus areas. No AI call — predictable + free.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type JourneyPhase = "morning" | "midday" | "evening";
type JourneyKind = "skill" | "tool" | "companion" | "journal" | "ritual" | "check-in";

interface JourneyStep {
  phase: JourneyPhase;
  emoji: string;
  label: string;
  minutes: number;
  why: string;
  route: string;
  kind: JourneyKind;
  title: string;
  done_at: string | null;
}

interface Journey {
  key: string;
  title: string;
  themeTemplates: string[];
  steps: [JourneyStep, JourneyStep, JourneyStep];
}

// Helper to build a step with both `label` and `title` so older readers still work.
const step = (s: Omit<JourneyStep, "title" | "done_at">): JourneyStep => ({
  ...s,
  title: s.label,
  done_at: null,
});

const JOURNEYS: Record<string, Journey> = {
  slow_spiral: {
    key: "slow_spiral",
    title: "Slowing the spiral",
    themeTemplates: [
      "Today's focus: slowing the spiral — one small thing at a time.",
      "Your last check-in landed heavy. Today is about steadying the next hour, not the whole day.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🆘", label: "Quick emergency check-in", minutes: 2, why: "A 2-minute pulse helps us know what your body needs right now.", route: "/check-in", kind: "check-in" }),
      step({ phase: "midday",  emoji: "🌿", label: "Ground yourself", minutes: 3, why: "Five senses, slow breath — anchor back into the room.", route: "/moments/ground", kind: "skill" }),
      step({ phase: "evening", emoji: "📝", label: "Name the biggest stressor", minutes: 4, why: "Putting it in words shrinks it down to a size you can actually hold.", route: "/journal/new", kind: "journal" }),
    ],
  },
  self_criticism: {
    key: "self_criticism",
    title: "Softening self-criticism",
    themeTemplates: [
      "Today's focus: softening the inner critic.",
      "You've been hard on yourself lately. Today is about meeting that with a little kindness.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🪞", label: "Capture the thought", minutes: 2, why: "Get the harsh thought out of your head and onto the page.", route: "/journal/new", kind: "journal" }),
      step({ phase: "midday",  emoji: "⚖️", label: "Evidence for and against", minutes: 4, why: "Ask: would I say this to someone I care about? What does the evidence actually show?", route: "/journal", kind: "journal" }),
      step({ phase: "evening", emoji: "🫶", label: "Self-compassion reflection", minutes: 3, why: "One sentence of warmth toward yourself before the day closes.", route: "/ritual/evening", kind: "ritual" }),
    ],
  },
  reconnection: {
    key: "reconnection",
    title: "Reconnection",
    themeTemplates: [
      "Today's focus: reconnection.",
      "You mentioned feeling lonely recently — today is about closing that gap a little.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🌅", label: "Check in with yourself", minutes: 2, why: "Notice what kind of connection you actually need today.", route: "/check-in", kind: "check-in" }),
      step({ phase: "midday",  emoji: "💭", label: "Reflect on connection", minutes: 4, why: "Who do you miss? Who feels safe? Write whatever comes up.", route: "/journal/new", kind: "journal" }),
      step({ phase: "evening", emoji: "🤝", label: "Plan one small social step", minutes: 3, why: "A text, a voice note, a walk past a friend. Something tiny.", route: "/journal/new", kind: "journal" }),
    ],
  },
  frustration: {
    key: "frustration",
    title: "Processing frustration",
    themeTemplates: [
      "Today's focus: processing frustration.",
      "You've been carrying anger this week. Today is about moving it through, not bottling it.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🌡️", label: "Emotional check-in", minutes: 2, why: "Name what colour the anger is today before it speaks for you.", route: "/check-in", kind: "check-in" }),
      step({ phase: "midday",  emoji: "💢", label: "Vent safely", minutes: 5, why: "No rules, no edits — write it out so it stops looping in your head.", route: "/moments/anger", kind: "skill" }),
      step({ phase: "evening", emoji: "🌊", label: "Reframe or release", minutes: 3, why: "What is this anger protecting? Keep what serves, let go of what doesn't.", route: "/journal/new", kind: "journal" }),
    ],
  },
  momentum: {
    key: "momentum",
    title: "Regaining momentum",
    themeTemplates: [
      "Today's focus: regaining momentum.",
      "You said things feel stuck lately. Today is about one small move, not a sprint.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🧱", label: "What's blocking you?", minutes: 3, why: "Name the wall before you try to walk around it.", route: "/journal/new", kind: "journal" }),
      step({ phase: "midday",  emoji: "🎯", label: "Pick one next step", minutes: 2, why: "Smaller than feels worth it. That's the right size.", route: "/journal", kind: "journal" }),
      step({ phase: "evening", emoji: "🎉", label: "Celebrate the movement", minutes: 2, why: "Tiny wins count. Mark it before bed.", route: "/ritual/evening", kind: "ritual" }),
    ],
  },
  steady_system: {
    key: "steady_system",
    title: "Steadying the system",
    themeTemplates: [
      "You mentioned feeling overwhelmed recently, so today's focus is steadying the system.",
      "Today's focus: steadying your nervous system, slowly.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🌿", label: "Ground yourself", minutes: 2, why: "A short 5-4-3-2-1 to start the day in your body, not in your head.", route: "/moments/ground", kind: "skill" }),
      step({ phase: "midday",  emoji: "🫁", label: "Slow your breathing", minutes: 3, why: "One round of TIPP or paced breath can drop your stress floor.", route: "/tools/tipp", kind: "tool" }),
      step({ phase: "evening", emoji: "🌙", label: "Wind down & reflect", minutes: 4, why: "A short ritual signals your body that the day is safe to close.", route: "/ritual/evening", kind: "ritual" }),
    ],
  },
  sitting_with_it: {
    key: "sitting_with_it",
    title: "Sitting with it gently",
    themeTemplates: [
      "Today's focus: sitting with it gently — no fixing required.",
      "Your last few check-ins have been heavy. Today we go slow, with room to feel.",
    ],
    steps: [
      step({ phase: "morning", emoji: "🌧️", label: "Check in with yourself", minutes: 2, why: "No agenda — just notice where the weight is sitting today.", route: "/check-in", kind: "check-in" }),
      step({ phase: "midday",  emoji: "📓", label: "A gentle journal prompt", minutes: 4, why: "Write to whoever or whatever you're grieving. It doesn't have to make sense.", route: "/moments/grief", kind: "skill" }),
      step({ phase: "evening", emoji: "🕯️", label: "A quiet wind-down", minutes: 3, why: "A soft close to a heavy day. Nothing more required than this.", route: "/ritual/evening", kind: "ritual" }),
    ],
  },
  maintain: {
    key: "maintain",
    title: "Maintaining steadiness",
    themeTemplates: [
      "A quiet, steady day — today's about keeping the thread going.",
      "You've been on a steady run. Today's focus is maintaining that.",
    ],
    steps: [
      step({ phase: "morning", emoji: "☀️", label: "Quick check-in", minutes: 2, why: "A 30-second pulse keeps your awareness sharp.", route: "/check-in", kind: "check-in" }),
      step({ phase: "midday",  emoji: "🌻", label: "A gratitude or a win", minutes: 3, why: "One thing that went okay today. Small counts.", route: "/journal/new", kind: "journal" }),
      step({ phase: "evening", emoji: "🌙", label: "Evening reflection", minutes: 3, why: "A short wind-down to close the loop on the day.", route: "/ritual/evening", kind: "ritual" }),
    ],
  },
};

const SELF_CRITICISM_TAGS = ["self-critical","self_critical","self critical","worthless","ashamed","shame","guilty","guilt","not enough","failure"];
const LONELY_TAGS = ["lonely","isolated","disconnected","alone","unseen"];
const ANGRY_TAGS = ["angry","anger","frustrated","frustration","resentful","resentment","irritated","rage"];
const STUCK_TAGS = ["stuck","unmotivated","blocked","flat","numb","procrastinating"];
const OVERWHELM_TAGS = ["anxious","anxiety","overwhelm","overwhelmed","racing","panicked","panic","stressed","stress"];
const HEAVY_TAGS = ["sad","sadness","grief","grieving","heavy","hopeless","down","low","depressed"];

function pickJourney(signals: {
  mood: number | null; stress: number | null;
  recentTags: string[]; recentSpiral: boolean; focusAreas: string[];
}): { key: string } {
  const { mood, stress, recentTags, recentSpiral, focusAreas } = signals;
  const has = (needles: string[]) => recentTags.some((t) => needles.includes(t));

  if ((mood !== null && mood <= 3) || (stress !== null && stress >= 8) || recentSpiral) return { key: "slow_spiral" };
  if (has(SELF_CRITICISM_TAGS)) return { key: "self_criticism" };
  if (has(LONELY_TAGS)) return { key: "reconnection" };
  if (has(ANGRY_TAGS)) return { key: "frustration" };
  if (has(STUCK_TAGS) || focusAreas.includes("motivation")) return { key: "momentum" };
  if (has(OVERWHELM_TAGS)) return { key: "steady_system" };
  if (has(HEAVY_TAGS)) return { key: "sitting_with_it" };
  return { key: "maintain" };
}

function pickTemplate(templates: string[], seed: string): string {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return templates[h % templates.length];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: userData, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;
    const today = new Date().toISOString().slice(0, 10);

    // Existing row for today?
    const { data: existing } = await supabase
      .from("daily_plans")
      .select("*")
      .eq("user_id", userId)
      .eq("plan_date", today)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ plan: existing, cached: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Gather signals
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const [{ data: latestCi }, { data: weekCi }, { data: spirals }, { data: focus }] = await Promise.all([
      supabase.from("check_ins")
        .select("mood_int,stress_int,created_at")
        .eq("user_id", userId)
        .gte("created_at", `${today}T00:00:00`)
        .order("created_at", { ascending: false })
        .limit(1),
      supabase.from("check_ins")
        .select("feeling_tags,created_at")
        .eq("user_id", userId)
        .gte("created_at", since7d)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase.from("spiral_sessions")
        .select("id,resolved_at")
        .eq("user_id", userId)
        .gte("created_at", since24h)
        .limit(1),
      supabase.from("user_focus_areas")
        .select("focus_area_id")
        .eq("user_id", userId),
    ]);

    const latest = latestCi?.[0];
    const tagFreq = new Map<string, number>();
    for (const row of weekCi ?? []) {
      for (const t of (row.feeling_tags ?? []) as string[]) {
        const k = String(t).toLowerCase();
        tagFreq.set(k, (tagFreq.get(k) || 0) + 1);
      }
    }
    const recentTags = [...tagFreq.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    const recentSpiral = (spirals ?? []).some((s: any) => !s.resolved_at);
    const focusAreas = (focus ?? []).map((f: any) => String(f.focus_area_id || "").toLowerCase());

    const selection = pickJourney({
      mood: typeof latest?.mood_int === "number" ? latest.mood_int : null,
      stress: typeof latest?.stress_int === "number" ? latest.stress_int : null,
      recentTags, recentSpiral, focusAreas,
    });

    const journey = JOURNEYS[selection.key];
    const themeLine = pickTemplate(journey.themeTemplates, `${userId}-${today}`);
    const steps = journey.steps.map((s) => ({ ...s, done_at: null }));

    const { data: saved, error: insErr } = await supabase
      .from("daily_plans")
      .insert({
        user_id: userId,
        plan_date: today,
        theme_line: themeLine,
        steps,
        journey_key: journey.key,
      })
      .select()
      .single();
    if (insErr) throw insErr;

    return new Response(JSON.stringify({ plan: saved, cached: false }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-daily-plan error", e);
    return new Response(JSON.stringify({ error: String((e as Error).message || e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
