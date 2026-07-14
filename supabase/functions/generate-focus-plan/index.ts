// generate-focus-plan
// Reads recent client signals, scores actions in focus_action_library,
// writes today's 3-slot plan (right_now / later_today / tonight) to
// focus_recommendations, and returns them. Idempotent per day.
//
// Preserves existing "Today's Focus" (YourPathTodayCard/generate-todays-focus).
// This is an additive real-life action plan.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type Slot = "right_now" | "later_today" | "this_afternoon" | "tonight";
const SLOTS: Slot[] = ["right_now", "later_today", "this_afternoon", "tonight"];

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
  triggers: string[]; // ordered by relevance
  mood: number | null;
  stress: number | null;
  hour: number;
}

const CARRY_TO_TRIGGER: Record<string, string[]> = {
  mind_wont_switch_off: ["overthinking", "anxiety", "sleep"],
  feel_overwhelmed: ["overwhelm", "stress"],
  burnt_out: ["burnout", "low_energy", "work_stress"],
  worried_about_relationship: ["relationship_stress"],
  grieving_someone: ["grief", "low_mood"],
  emotionally_exhausted: ["burnout", "low_mood"],
  conflict_with_family: ["relationship_stress", "anger"],
  feel_lonely: ["loneliness", "low_mood"],
};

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
};

function pickSlotBands(slot: Slot): string[] {
  if (slot === "this_afternoon") return ["this_afternoon", "later_today", "any"];
  return [slot, "any"];
}

function scoreAction(a: LibraryAction, s: Signals, slot: Slot, seenIds: Set<string>, skipCountByCat: Map<string, number>): number {
  let score = a.weight;

  // Slot fit
  const bands = pickSlotBands(slot);
  if (a.time_bands.some((b) => bands.includes(b))) score += 2;
  else score -= 1;

  // Trigger fit (top trigger weighted more)
  s.triggers.forEach((t, i) => {
    if (a.triggers.includes(t)) score += (i === 0 ? 4 : i === 1 ? 2.5 : 1.5);
  });

  // Mood adjustments
  if (s.mood !== null) {
    if (s.mood <= 4 && a.intensity === 1) score += 0.5;
    if (s.mood >= 7 && a.category === "productivity") score += 0.5;
  }

  // Prefer offline for at least 2/3 slots — penalize theralink_tool slightly
  if (a.category === "theralink_tool") score -= 0.5;

  // Novelty: seen today already? hard drop
  if (seenIds.has(a.id)) return -Infinity;

  // Category burnout: if user skipped this category a lot recently, tone down
  const skipped = skipCountByCat.get(a.category) ?? 0;
  score -= Math.min(skipped * 0.5, 2);

  // Tiny random jitter so ties aren't deterministic
  score += Math.random() * 0.4;

  return score;
}

function localHour(): number {
  return new Date().getUTCHours();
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

    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;

    const body = await req.json().catch(() => ({}));
    const force: boolean = !!body?.force;
    const swapSlot: Slot | null = SLOTS.includes(body?.swap_slot) ? body.swap_slot : null;

    const today = new Date().toISOString().slice(0, 10);

    // If not forcing and full plan already exists, return it
    if (!force && !swapSlot) {
      const { data: existing } = await admin
        .from("focus_recommendations")
        .select("*")
        .eq("user_id", user.id)
        .eq("focus_date", today);
      if (existing && existing.length >= SLOTS.length) {
        return new Response(JSON.stringify({ recommendations: existing }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Gather signals: carrying areas + last check-in + last 7d skip counts
    const { data: profile } = await admin
      .from("profiles")
      .select("life_experiences, custom_focus_areas")
      .eq("id", user.id)
      .maybeSingle();

    const carrying: string[] = (profile as any)?.life_experiences ?? [];
    const triggers: string[] = [];
    for (const c of carrying) {
      const mapped = CARRY_TO_TRIGGER[c] ?? [];
      for (const t of mapped) if (!triggers.includes(t)) triggers.push(t);
    }

    const { data: lastCheckin } = await admin
      .from("check_ins")
      .select("mood_int, stress_int, feeling_tags, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const mood = (lastCheckin as any)?.mood_int ?? null;
    const stress = (lastCheckin as any)?.stress_int ?? null;
    for (const tag of ((lastCheckin as any)?.feeling_tags ?? []) as string[]) {
      const key = String(tag).toLowerCase();
      const mapped = TAG_TO_TRIGGER[key] ?? [];
      for (const t of mapped) if (!triggers.includes(t)) triggers.push(t);
    }

    // Stress/mood-derived fallback triggers
    if (triggers.length === 0) {
      if (stress !== null && stress >= 7) triggers.push("stress", "overwhelm");
      if (mood !== null && mood <= 4) triggers.push("low_mood");
      if (triggers.length === 0) triggers.push("stress"); // generic
    }

    // Recently shown ids (14 days) for novelty
    const fourteenAgo = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
    const { data: recent } = await admin
      .from("focus_recommendations")
      .select("action_id, status, category, focus_date")
      .eq("user_id", user.id)
      .gte("focus_date", fourteenAgo);
    const seenIds = new Set<string>();
    const skipCountByCat = new Map<string, number>();
    for (const r of (recent as any[]) ?? []) {
      if (r.action_id) seenIds.add(r.action_id);
      if (r.status === "skipped" && r.category) {
        skipCountByCat.set(r.category, (skipCountByCat.get(r.category) ?? 0) + 1);
      }
    }

    // Load library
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

    const signals: Signals = { triggers, mood, stress, hour: localHour() };

    // Determine slots to (re)generate
    const slotsToGenerate: Slot[] = swapSlot ? [swapSlot] : SLOTS;

    // If not forcing, keep existing rows for non-target slots
    let existingBySlot: Record<Slot, any> = { right_now: null, later_today: null, this_afternoon: null, tonight: null };
    if (!force || swapSlot) {
      const { data: existingRows } = await admin
        .from("focus_recommendations")
        .select("*")
        .eq("user_id", user.id)
        .eq("focus_date", today);
      for (const r of (existingRows as any[]) ?? []) {
        existingBySlot[r.slot as Slot] = r;
      }
    }

    // Score once per slot; pick top action; exclude picks from same-day duplicates
    const chosen: Record<Slot, LibraryAction | null> = { right_now: null, later_today: null, this_afternoon: null, tonight: null };
    const dayPickIds = new Set<string>();

    for (const slot of slotsToGenerate) {
      // Local seen set includes recently-shown + already-picked-today
      const localSeen = new Set<string>([...seenIds, ...dayPickIds]);
      // If swapping a slot, allow re-showing anything except what's still in today's other slots
      if (swapSlot) {
        // Remove ids that are the current row being replaced
        const cur = existingBySlot[slot];
        if (cur?.action_id) localSeen.add(cur.action_id); // never repeat the same action on swap
        // Ensure other slots' current ids are excluded
        for (const s of SLOTS) {
          if (s !== slot && existingBySlot[s]?.action_id) localSeen.add(existingBySlot[s].action_id);
        }
      }

      const scored = library
        .map((a) => ({ a, score: scoreAction(a, signals, slot, localSeen, skipCountByCat) }))
        .filter((x) => Number.isFinite(x.score))
        .sort((x, y) => y.score - x.score);

      chosen[slot] = scored[0]?.a ?? null;
      if (chosen[slot]) dayPickIds.add(chosen[slot]!.id);
    }

    // Build rows and upsert
    const primaryTrigger = triggers[0] ?? "stress";
    const reasonFor = (a: LibraryAction) => {
      const matched = a.triggers.find((t) => triggers.includes(t));
      if (matched) return `Chosen because you mentioned ${matched.replace(/_/g, " ")}.`;
      if (stress !== null && stress >= 7) return "Chosen because your stress has been high.";
      if (mood !== null && mood <= 4) return "Chosen because your mood has been low.";
      return "A gentle suggestion for today.";
    };

    const rows: any[] = [];
    for (const slot of slotsToGenerate) {
      const a = chosen[slot];
      if (!a) continue;
      rows.push({
        user_id: user.id,
        focus_date: today,
        slot,
        action_id: a.id,
        title: a.title,
        body: a.body,
        category: a.category,
        reason: reasonFor(a),
        route: a.route,
        status: "pending",
      });
    }

    if (rows.length > 0) {
      // Delete rows for the slots we're regenerating, then insert
      const slotsList = slotsToGenerate;
      const { error: delErr } = await admin
        .from("focus_recommendations")
        .delete()
        .eq("user_id", user.id)
        .eq("focus_date", today)
        .in("slot", slotsList);
      if (delErr) console.error("delete existing focus recs failed", delErr);

      const { error: insErr } = await admin.from("focus_recommendations").insert(rows);
      if (insErr) throw insErr;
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
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
