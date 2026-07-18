
import { verifyJwt } from "../_shared/auth.ts";// generate-focus-plan
// Reads recent client signals, scores actions in focus_action_library,
// writes today's 4-slot plan (right_now / later_today / this_afternoon /
// tonight) to focus_recommendations, and returns them. When force=true or
// custom_text is provided, the full plan is regenerated.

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
  triggers: string[];
  boostedCategories: string[];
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

  const bands = pickSlotBands(slot);
  if (a.time_bands.some((b) => bands.includes(b))) score += 2;
  else score -= 1;

  s.triggers.forEach((t, i) => {
    if (a.triggers.includes(t)) score += (i === 0 ? 4 : i === 1 ? 2.5 : 1.5);
  });

  if (s.boostedCategories.includes(a.category)) score += 3;

  if (s.mood !== null) {
    if (s.mood <= 4 && a.intensity === 1) score += 0.5;
    if (s.mood >= 7 && a.category === "productivity") score += 0.5;
  }

  if (a.category === "theralink_tool") score -= 0.5;

  if (seenIds.has(a.id)) return -Infinity;

  const skipped = skipCountByCat.get(a.category) ?? 0;
  score -= Math.min(skipped * 0.5, 2);

  score += Math.random() * 0.4;
  return score;
}

function localHour(): number {
  return new Date().getUTCHours();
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
    "relationship_stress", "work_stress",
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

    const { data: userData, error: userErr } = await verifyJwt(req.headers.get('Authorization'));
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const user = userData.user;

    const body = await req.json().catch(() => ({}));
    const force: boolean = !!body?.force;
    const customText: string | undefined = typeof body?.custom_text === "string" ? body.custom_text : undefined;

    const today = new Date().toISOString().slice(0, 10);

    // Return cached plan only when neither force nor custom_text is provided
    if (!force && !customText) {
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

    // Always re-read latest carrying tags so edits take effect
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
    const effectiveCustom = customText ?? ((profile as any)?.custom_focus_areas?.[0] as string | undefined);
    if (effectiveCustom && effectiveCustom.trim()) {
      const cls = await classifyCustomText(effectiveCustom, allCategories);
      for (const t of cls.inferred_tags) if (!triggers.includes(t)) triggers.unshift(t);
      boostedCategories = cls.categories;
    }

    // Fallback triggers
    if (triggers.length === 0) {
      if (stress !== null && stress >= 7) triggers.push("stress", "overwhelm");
      if (mood !== null && mood <= 4) triggers.push("low_mood");
      if (triggers.length === 0) triggers.push("stress");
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

    const signals: Signals = { triggers, boostedCategories, mood, stress, hour: localHour() };

    // Regenerate the full plan
    const chosen: Record<Slot, LibraryAction | null> = { right_now: null, later_today: null, this_afternoon: null, tonight: null };
    const dayPickIds = new Set<string>();

    for (const slot of SLOTS) {
      const localSeen = new Set<string>([...seenIds, ...dayPickIds]);
      const scored = library
        .map((a) => ({ a, score: scoreAction(a, signals, slot, localSeen, skipCountByCat) }))
        .filter((x) => Number.isFinite(x.score))
        .sort((x, y) => y.score - x.score);
      chosen[slot] = scored[0]?.a ?? null;
      if (chosen[slot]) dayPickIds.add(chosen[slot]!.id);
    }

    const reasonFor = (a: LibraryAction) => {
      const matched = a.triggers.find((t) => triggers.includes(t));
      if (matched) return `For ${matched.replace(/_/g, " ")}.`;
      if (stress !== null && stress >= 7) return "Because stress has been high.";
      if (mood !== null && mood <= 4) return "A gentle step while mood is low.";
      return "A gentle suggestion for today.";
    };

    const rows: any[] = [];
    for (const slot of SLOTS) {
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
      // Upsert on the unique (user_id, focus_date, slot) index so concurrent
      // invocations don't collide between the delete+insert race window.
      const { error: upsertErr } = await admin
        .from("focus_recommendations")
        .upsert(rows, { onConflict: "user_id,focus_date,slot" });
      if (upsertErr) throw upsertErr;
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
