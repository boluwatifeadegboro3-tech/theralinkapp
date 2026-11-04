
import { verifyJwt } from "../_shared/auth.ts";
// Generates a personalized daily focus for the signed-in user.
// Deterministic journey selection with per-phase variant rotation so the
// same journey produces different steps day-to-day.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type JourneyPhase = "morning" | "midday" | "evening";
type JourneyKind = "skill" | "tool" | "companion" | "journal" | "ritual" | "check-in";

interface PhaseVariant {
  variant_id: string;
  emoji: string;
  label: string;
  minutes: number;
  why: string;
  route: string;
  kind: JourneyKind;
}
interface Journey {
  key: string;
  title: string;
  themeTemplates: string[];
  variants: Record<JourneyPhase, PhaseVariant[]>;
}

const v = (variant_id: string, emoji: string, label: string, minutes: number, why: string, route: string, kind: JourneyKind): PhaseVariant =>
  ({ variant_id, emoji, label, minutes, why, route, kind });
const J = (r: string) => (r.includes("?") ? `${r}&from=focus` : `${r}?from=focus`);
const C = (mode?: string) => (mode ? `/check-in?autostart=${mode}&from=focus` : `/check-in?autostart=1&from=focus`);
const W = (p: string) => `/journal/new?prompt=${p}&from=focus`;
const R = () => `/ritual/evening?from=focus`;

const JOURNEYS: Record<string, Journey> = {
  slow_spiral: {
    key: "slow_spiral", title: "Slowing the spiral",
    themeTemplates: [
      "Today's focus: slowing the spiral. one small thing at a time.",
      "Your last check-in landed heavy. Today is about steadying the next hour, not the whole day.",
    ],
    variants: {
      morning: [v("emergency_pulse","🆘","Emergency check-in",2,"A 2-minute pulse so we know what your body needs right now.",C("quick"),"check-in"),
                v("safe_arrival","🫶","Land safely first",2,"Hand on chest, three slow breaths, then a one-tap check-in.",C("quick"),"check-in")],
      midday:  [v("ground_54321","🌿","Ground yourself",3,"Five senses, slow breath. anchor back into the room.",J("/moments/ground"),"skill"),
                v("cold_reset","🧊","Cold-water reset",2,"Cold splash or cold drink. fastest way to drop your stress floor.",J("/tools/cold-reset"),"tool"),
                v("tipp_round","🫁","One round of TIPP",3,"Temperature, intense exercise, paced breathing.",J("/tools/tipp"),"tool")],
      evening: [v("name_stressor","📝","Name the biggest stressor",4,"Putting it in words shrinks it to a size you can hold.",W("biggest-stressor"),"journal"),
                v("one_smallest_thing","🌱","One smallest next thing",3,"Not the right thing. Not the best thing. The smallest thing.",W("smallest-next-step"),"journal"),
                v("soft_close","🕯️","A soft close",3,"No fixing tonight. Just a quiet ritual to mark the end.",R(),"ritual")],
    },
  },
  self_criticism: {
    key: "self_criticism", title: "Softening self-criticism",
    themeTemplates: ["Today's focus: softening the inner critic.","You've been hard on yourself lately. Today is about meeting that with a little kindness."],
    variants: {
      morning: [v("capture_thought","🪞","Capture the thought",2,"Get the harsh thought out of your head and onto the page.",W("inner-critic"),"journal"),
                v("critic_voice","🎙️","Who's voice is it?",3,"Whose words is the critic borrowing today?",W("critic-voice"),"journal")],
      midday:  [v("evidence_check","⚖️","Evidence for and against",4,"Would you say this to someone you love?",W("evidence-check"),"journal"),
                v("reframe_kind","💬","Kinder reframe",3,"Rewrite the harshest line the way you'd speak to a friend.",W("kinder-reframe"),"journal")],
      evening: [v("self_compassion","🫶","Self-compassion reflection",3,"One sentence of warmth toward yourself before the day closes.",R(),"ritual"),
                v("letter_to_self","💌","A short letter to you",4,"Write to the version of you who got through today.",W("letter-to-self"),"journal")],
    },
  },
  overthinking: {
    key: "overthinking", title: "Quieting the overthinking",
    themeTemplates: ["Today's focus: quieting the loop. get it out of your head and onto the page.","Your mind's been working overtime. Today is about emptying the tabs."],
    variants: {
      morning: [v("brain_dump","🧠","Brain dump",5,"Empty the tabs. Don't edit. Don't organise. Just out.",W("brain-dump"),"journal"),
                v("worry_window","⏳","Set a worry window",3,"Park it for later. 3 loudest worries + a time to revisit.",W("worry-window"),"journal")],
      midday:  [v("thought_challenge","🧩","Thought challenge",4,"One thought. Evidence? Another angle?",W("thought-challenge"),"journal"),
                v("zoom_out","🌍","Zoom out: 10 years",3,"Will this matter in 10 minutes, 10 weeks, 10 years?",W("zoom-out"),"journal")],
      evening: [v("evening_release","🌬️","Evening release",3,"Write what you're putting down before sleep.",W("evening-release"),"journal"),
                v("wind_down_ritual","🌙","Wind-down ritual",4,"A short ritual so the mind knows the day is closed.",R(),"ritual")],
    },
  },
  confidence: {
    key: "confidence", title: "Building confidence",
    themeTemplates: ["Today's focus: building confidence. starting from what's already true.","Confidence isn't a feeling, it's a record. Today we add to it."],
    variants: {
      morning: [v("confidence_pulse","💪","Confidence check-in",2,"Where's your confidence today, honestly?",C("quick"),"check-in"),
                v("strength_spot","✨","Strength spotting",3,"Name one strength you used yesterday. even quietly.",W("strength-spotting"),"journal")],
      midday:  [v("small_wins","🏅","Small-win inventory",4,"List 3 wins from this week. Tiny ones count most.",W("small-wins"),"journal"),
                v("proud_moment","🌟","One proud moment",3,"A moment you handled better than you expected.",W("proud-moment"),"journal")],
      evening: [v("self_belief","🌳","Self-belief reflection",3,"What did today show you about who you are?",R(),"ritual"),
                v("tomorrow_strength","🔥","One strength for tomorrow",2,"Pick the one you'll lead with.",W("tomorrow-strength"),"journal")],
    },
  },
  reconnection: {
    key: "reconnection", title: "Reconnection",
    themeTemplates: ["Today's focus: reconnection.","You mentioned feeling lonely recently. today is about closing that gap a little."],
    variants: {
      morning: [v("connection_pulse","🌅","Check in with yourself",2,"What kind of connection do you actually need today?",C("quick"),"check-in"),
                v("safe_people","👥","Who feels safe?",3,"Name two people whose presence softens you.",W("safe-people"),"journal")],
      midday:  [v("connection_reflect","💭","Reflect on connection",4,"Who do you miss? Write whatever comes up.",W("connection"),"journal"),
                v("loneliness_letter","✉️","Letter to your loneliness",4,"Speak to it like a tired friend.",W("loneliness-letter"),"journal")],
      evening: [v("small_outreach","🤝","One small outreach",3,"A text, a voice note, a like on an old photo.",W("small-outreach"),"journal"),
                v("reach_plan","📅","Plan one tiny meet-up",3,"A walk, a coffee, a five-minute call this week.",W("reach-plan"),"journal")],
    },
  },
  frustration: {
    key: "frustration", title: "Processing frustration",
    themeTemplates: ["Today's focus: processing frustration.","You've been carrying anger this week. Today is about moving it through, not bottling it."],
    variants: {
      morning: [v("anger_pulse","🌡️","Emotional check-in",2,"Name the colour of the anger before it speaks for you.",C("quick"),"check-in"),
                v("body_anger","🔥","Where does it live?",3,"Scan: jaw, shoulders, chest, gut. Where is the heat sitting?",J("/moments/ground"),"skill")],
      midday:  [v("vent_safely","💢","Vent safely",5,"No rules, no edits. write it out so it stops looping.",J("/moments/anger"),"skill"),
                v("cold_anger","🧊","Cool the system",2,"Cold water on the face or wrists for 30 seconds.",J("/tools/cold-reset"),"tool")],
      evening: [v("reframe_release","🌊","Reframe or release",3,"What's this anger protecting?",W("anger-reframe"),"journal"),
                v("boundary_note","🛡️","One boundary to hold",3,"Anger often points at a line. Write the line clearly.",W("boundary-note"),"journal")],
    },
  },
  stress_recovery: {
    key: "stress_recovery", title: "Recovering from stress",
    themeTemplates: ["Today's focus: recovery. the storm's passing, the body still catches up.","You've been through a lot this week. Today is repair, not push."],
    variants: {
      morning: [v("recovery_ground","🌿","Slow grounding",3,"Long exhales, soft eyes. Start in the body.",J("/moments/ground"),"skill"),
                v("body_weather","☁️","Body weather report",2,"Just notice. tight, warm, heavy, light?",C("body"),"check-in")],
      midday:  [v("trigger_map","🗺️","Map your stress triggers",5,"What set the alarm off this week? Pattern it.",W("trigger-map"),"journal"),
                v("what_helped","💧","What helped most?",3,"Note 2 things that actually softened the week.",W("what-helped"),"journal")],
      evening: [v("nervous_reset","🫁","Nervous system reset",4,"TIPP or paced breath. tell the body the threat is past.",J("/tools/tipp"),"tool"),
                v("soft_close","🕯️","A soft close",3,"Recovery is its own work. Mark the end gently.",R(),"ritual")],
    },
  },
  momentum: {
    key: "momentum", title: "Regaining momentum",
    themeTemplates: ["Today's focus: regaining momentum.","You said things feel stuck lately. Today is about one small move, not a sprint."],
    variants: {
      morning: [v("whats_blocking","🧱","What's blocking you?",3,"Name the wall before you try to walk around it.",W("whats-blocking"),"journal"),
                v("energy_pulse","⚡","Energy check-in",2,"Where's the battery at? Plan from there.",C("quick"),"check-in")],
      midday:  [v("next_step","🎯","Pick one next step",2,"Smaller than feels worth it. That's the right size.",W("next-step"),"journal"),
                v("two_minute","⏱️","A 2-minute version",2,"What's the tiniest start in 2 minutes?",W("two-minute"),"journal")],
      evening: [v("celebrate_move","🎉","Celebrate the movement",2,"Tiny wins count. Mark it before bed.",R(),"ritual"),
                v("tomorrow_one","📌","One thing for tomorrow",2,"Set the next move so you don't decide twice.",W("tomorrow-one"),"journal")],
    },
  },
  steady_system: {
    key: "steady_system", title: "Steadying the system",
    themeTemplates: ["You mentioned feeling overwhelmed recently, so today's focus is steadying the system.","Today's focus: steadying your nervous system, slowly."],
    variants: {
      morning: [v("ground_54321","🌿","Ground yourself",2,"A short 5-4-3-2-1 to start in your body, not your head.",J("/moments/ground"),"skill"),
                v("soft_arrival","🫧","Soft arrival",2,"Three slow breaths before the day asks anything of you.",C("quick"),"check-in")],
      midday:  [v("tipp_breath","🫁","Slow your breathing",3,"One round of TIPP or paced breath drops the stress floor.",J("/tools/tipp"),"tool"),
                v("overwhelm_dump","📝","Overwhelm dump",4,"List everything pressing. Cross off what isn't really yours.",W("overwhelm-dump"),"journal")],
      evening: [v("wind_down","🌙","Wind down & reflect",4,"A short ritual tells your body the day is safe to close.",R(),"ritual"),
                v("one_less","➖","One less for tomorrow",3,"What can you drop or delay from tomorrow's list?",W("one-less"),"journal")],
    },
  },
  sleep: {
    key: "sleep", title: "Resetting your sleep",
    themeTemplates: ["Today's focus: resetting your sleep. small levers, not a perfect night.","Sleep's been off lately. Today we work backwards from bedtime."],
    variants: {
      morning: [v("energy_pulse","🔋","Energy check-in",2,"Honest read of the tank. pace from there.",C("quick"),"check-in"),
                v("light_walk","☀️","Light in your eyes",3,"Ten minutes of outdoor light resets the day's clock.",W("light-walk"),"journal")],
      midday:  [v("caffeine_audit","☕","Caffeine & screens audit",4,"Plot the day's stimulants. Cap caffeine after 2pm.",W("caffeine-audit"),"journal"),
                v("mid_day_pause","😌","Midday pause",3,"A 3-minute pause beats a 20-minute scroll.",J("/tools/tipp"),"tool")],
      evening: [v("wind_down","🌙","Wind-down ritual",4,"Lights low, screens away, signal sleep to your body.",R(),"ritual"),
                v("tomorrow_dump","📓","Tomorrow dump",3,"Write tomorrow's worries down so they don't wake you.",W("tomorrow-dump"),"journal")],
    },
  },
  body_awareness: {
    key: "body_awareness", title: "Coming back into your body",
    themeTemplates: ["Today's focus: coming back into your body. slowly, no demands.","You've been far from your body lately. Today's a soft return."],
    variants: {
      morning: [v("body_scan","🫀","Slow body scan",3,"Top to toe, no fixing. just notice.",J("/moments/ground"),"skill"),
                v("body_weather","☁️","Body weather report",2,"Warm, tight, heavy, light? Where?",C("body"),"check-in")],
      midday:  [v("sensory_anchor","🌿","Sensory anchor (5-4-3-2-1)",3,"Anchor back through the senses.",J("/moments/ground"),"skill"),
                v("movement_note","🚶","Gentle movement",5,"Stretch, walk, sway. Five minutes is enough.",W("movement-note"),"journal")],
      evening: [v("warmth_ritual","🛁","Warmth & wind-down",4,"Warm shower, soft layers, slow breath.",R(),"ritual"),
                v("body_thanks","🤍","Thank one part",2,"One part of you that carried you today.",W("body-thanks"),"journal")],
    },
  },
  sitting_with_it: {
    key: "sitting_with_it", title: "Sitting with it gently",
    themeTemplates: ["Today's focus: sitting with it gently. no fixing required.","Your last few check-ins have been heavy. Today we go slow, with room to feel."],
    variants: {
      morning: [v("weight_pulse","🌧️","Check in with yourself",2,"Just notice where the weight is sitting today.",C("quick"),"check-in"),
                v("soft_arrival","🫧","Soft arrival",2,"Hand on heart, three breaths, no demands.",C("quick"),"check-in")],
      midday:  [v("grief_prompt","📓","A gentle journal prompt",4,"Write to whoever or whatever you're missing.",J("/moments/grief"),"skill"),
                v("letter_to_self","💌","Letter to today-you",4,"Speak to the version of you carrying this.",W("letter-to-today"),"journal")],
      evening: [v("quiet_wind_down","🕯️","A quiet wind-down",3,"A soft close. Nothing more required.",R(),"ritual"),
                v("keep_release","🍃","Keep one, release one",3,"One thing to hold, one to set down.",W("keep-release"),"journal")],
    },
  },
  maintain: {
    key: "maintain", title: "Maintaining steadiness",
    themeTemplates: ["A quiet, steady day. today's about keeping the thread going.","You've been on a steady run. Today's focus is maintaining that."],
    variants: {
      morning: [v("quick_pulse","☀️","Quick check-in",2,"A 30-second pulse keeps your awareness sharp.",C("quick"),"check-in"),
                v("intention","🌅","Mood pulse + intention",2,"Set one word for the day before it sets one for you.",C("intention"),"check-in"),
                v("body_weather","☁️","Body weather report",2,"Notice the body before the to-do list.",C("body"),"check-in")],
      midday:  [v("gratitude","🌻","Three things, small",3,"Three small things. coffee, light, a song.",W("gratitude"),"journal"),
                v("one_win","🏆","One small win",2,"One thing that went okay today.",W("one-win"),"journal"),
                v("savor","🍃","Savouring moment",3,"Recall a tiny good moment in detail.",W("savor"),"journal"),
                v("strength_spot","✨","Strength spotting",3,"Catch yourself doing something well.",W("strength-spotting"),"journal")],
      evening: [v("evening_ritual","🌙","Evening reflection",3,"A short wind-down to close the loop on the day.",R(),"ritual"),
                v("takeaway","🪶","What I'm taking with me",3,"One thing from today worth keeping.",W("takeaway"),"journal"),
                v("wins_of_day","🏅","Wins of the day",3,"Two or three wins, however small.",W("wins-of-day"),"journal")],
    },
  },
};

const SELF_CRITICISM_TAGS = ["self-critical","self_critical","self critical","worthless","ashamed","shame","guilty","guilt","not enough","failure"];
const OVERTHINK_TAGS = ["overthinking","ruminating","rumination","looping","racing thoughts","cant stop thinking","can't stop thinking","spinning"];
const CONFIDENCE_TAGS = ["imposter","self-doubt","self doubt","insecure","small","unsure"];
const LONELY_TAGS = ["lonely","isolated","disconnected","alone","unseen"];
const ANGRY_TAGS = ["angry","anger","frustrated","frustration","resentful","resentment","irritated","rage"];
const STUCK_TAGS = ["stuck","unmotivated","blocked","flat","procrastinating"];
const OVERWHELM_TAGS = ["anxious","anxiety","overwhelm","overwhelmed","racing","panicked","panic","stressed","stress"];
const SLEEP_TAGS = ["tired","exhausted","insomnia","couldn't sleep","cant sleep","can't sleep","sleepy"];
const BODY_DISCONNECT_TAGS = ["disconnected","numb","dissociated","foggy","detached"];
const HEAVY_TAGS = ["sad","sadness","grief","grieving","heavy","hopeless","down","low","depressed"];

function pickJourney(s: {
  mood: number | null; stress: number | null; recentTags: string[];
  recentSpiral: boolean; focusAreas: string[]; stressAvg3d: number | null;
}): { key: string } {
  const has = (n: string[]) => s.recentTags.some((t) => n.includes(t));
  if ((s.mood !== null && s.mood <= 3) || (s.stress !== null && s.stress >= 8) || s.recentSpiral) return { key: "slow_spiral" };
  if (has(SELF_CRITICISM_TAGS)) return { key: "self_criticism" };
  if (has(OVERTHINK_TAGS)) return { key: "overthinking" };
  if (has(CONFIDENCE_TAGS) || s.focusAreas.includes("confidence")) return { key: "confidence" };
  if (has(LONELY_TAGS)) return { key: "reconnection" };
  if (has(ANGRY_TAGS)) return { key: "frustration" };
  if (s.stressAvg3d !== null && s.stressAvg3d >= 6 && (s.mood === null || s.mood >= 5)) return { key: "stress_recovery" };
  if (has(STUCK_TAGS) || s.focusAreas.includes("motivation")) return { key: "momentum" };
  if (has(OVERWHELM_TAGS)) return { key: "steady_system" };
  if (has(SLEEP_TAGS) || s.focusAreas.includes("sleep")) return { key: "sleep" };
  if (has(BODY_DISCONNECT_TAGS)) return { key: "body_awareness" };
  if (has(HEAVY_TAGS)) return { key: "sitting_with_it" };
  return { key: "maintain" };
}

function hashStr(seed: string): number {
  let h = 2166136261 >>> 0;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
function pickTemplate(templates: string[], seed: string): string {
  return templates[hashStr(seed) % templates.length];
}
function pickVariant(variants: PhaseVariant[], seed: string, recentlyUsed: string[]): PhaseVariant {
  const fresh = variants.filter((x) => !recentlyUsed.includes(x.variant_id));
  const pool = fresh.length > 0 ? fresh : variants;
  return pool[hashStr(seed) % pool.length];
}
function buildSteps(key: string, seed: string, history: any) {
  const j = JOURNEYS[key];
  const phases: JourneyPhase[] = ["morning","midday","evening"];
  return phases.map((phase) => {
    const used: string[] = history?.[key]?.[phase] ?? [];
    const chosen = pickVariant(j.variants[phase], `${seed}-${key}-${phase}`, used);
    return { ...chosen, phase, title: chosen.label, done_at: null };
  });
}
function rememberAll(history: any, key: string, steps: any[]) {
  const next = { ...(history ?? {}) };
  const j = { ...(next[key] ?? {}) };
  for (const s of steps) {
    const list = [s.variant_id, ...((j[s.phase] ?? []).filter((id: string) => id !== s.variant_id))].slice(0, 4);
    j[s.phase] = list;
  }
  next[key] = j;
  return next;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: userData, error: userErr } = await verifyJwt(req.headers.get('Authorization'));
    if (userErr || !userData.user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const userId = userData.user.id;

    const rl = await checkRateLimit(`generate-daily-plan:user:${userId}`, 20, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    const { data: existing } = await supabase
      .from("daily_plans").select("*").eq("user_id", userId).eq("plan_date", today).maybeSingle();

    // Pull recent variant_history across last 7 days to avoid repeats
    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const { data: recentPlans } = await supabase
      .from("daily_plans").select("variant_history,steps,journey_key,plan_date")
      .eq("user_id", userId).gte("plan_date", since7d)
      .order("plan_date", { ascending: false }).limit(7);

    // Merge histories newest-first
    let mergedHistory: any = {};
    for (const row of recentPlans ?? []) {
      const h = (row as any).variant_history ?? {};
      for (const k of Object.keys(h)) {
        const j = mergedHistory[k] ?? {};
        for (const phase of ["morning","midday","evening"]) {
          const existing = j[phase] ?? [];
          const incoming = h[k][phase] ?? [];
          j[phase] = [...existing, ...incoming.filter((id: string) => !existing.includes(id))].slice(0, 4);
        }
        mergedHistory[k] = j;
      }
    }

    if (existing) {
      return new Response(JSON.stringify({ plan: existing, cached: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const since3dIso = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const since7dIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const [{ data: latestCi }, { data: weekCi }, { data: stress3d }, { data: spirals }, { data: focus }] = await Promise.all([
      supabase.from("check_ins").select("mood_int,stress_int,created_at").eq("user_id", userId).gte("created_at", `${today}T00:00:00`).order("created_at", { ascending: false }).limit(1),
      supabase.from("check_ins").select("feeling_tags,created_at").eq("user_id", userId).gte("created_at", since7dIso).order("created_at", { ascending: false }).limit(30),
      supabase.from("check_ins").select("stress_int").eq("user_id", userId).gte("created_at", since3dIso),
      supabase.from("spiral_sessions").select("id,completed_at").eq("user_id", userId).gte("created_at", since24h).limit(1),
      supabase.from("user_focus_areas").select("focus_area_id").eq("user_id", userId),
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
    const recentSpiral = (spirals ?? []).some((s: any) => !s.completed_at);
    const focusAreas = (focus ?? []).map((f: any) => String(f.focus_area_id || "").toLowerCase());
    const stressVals = (stress3d ?? []).map((r: any) => r.stress_int).filter((n: any) => typeof n === "number");
    const stressAvg3d = stressVals.length ? stressVals.reduce((a: number, b: number) => a + b, 0) / stressVals.length : null;

    const selection = pickJourney({
      mood: typeof latest?.mood_int === "number" ? latest.mood_int : null,
      stress: typeof latest?.stress_int === "number" ? latest.stress_int : null,
      recentTags, recentSpiral, focusAreas, stressAvg3d,
    });

    const journey = JOURNEYS[selection.key];
    const themeLine = pickTemplate(journey.themeTemplates, `${userId}-${today}`);
    const steps = buildSteps(selection.key, `${userId}-${today}`, mergedHistory);
    const variant_history = rememberAll(mergedHistory, selection.key, steps);

    const { data: saved, error: insErr } = await supabase
      .from("daily_plans")
      .insert({
        user_id: userId, plan_date: today,
        theme_line: themeLine, steps,
        journey_key: journey.key,
        variant_history,
      })
      .select().single();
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
