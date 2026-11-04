
import { verifyJwt } from "../_shared/auth.ts";
// suggest-focus-areas — keyword + signal scorer for Focus Areas suggestions.
// No LLM. Reads check_ins (feeling_tags, reflection_text) + profiles.onboarding_goals
// and matches them against a small keyword index over the taxonomy.
// Returns up to 5 suggestions with a one-line "why".

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// (id, label, keywords[]) — kept terse on purpose. We only need rough match.
const TAXONOMY: { id: string; label: string; keywords: string[] }[] = [
  { id: "overthinking_everything", label: "I'm overthinking everything", keywords: ["overthink", "thinking too much", "rumination", "ruminating", "spiraling", "spiralling"] },
  { id: "cant_switch_mind_off", label: "I can't switch my mind off", keywords: ["can't switch off", "mind racing", "racing thoughts", "won't stop thinking", "restless mind"] },
  { id: "feel_overwhelmed", label: "I feel overwhelmed", keywords: ["overwhelm", "overwhelmed", "too much"] },
  { id: "everything_too_much", label: "Everything feels too much", keywords: ["too much", "can't cope", "drowning"] },
  { id: "feel_stuck", label: "I feel stuck", keywords: ["stuck", "going nowhere", "no direction"] },
  { id: "feel_numb", label: "I feel numb", keywords: ["numb", "flat", "empty", "nothing"] },
  { id: "emotionally_exhausted", label: "I feel emotionally exhausted", keywords: ["exhausted", "drained", "no energy left"] },
  { id: "burnt_out", label: "I'm burnt out", keywords: ["burnout", "burnt out", "burned out"] },
  { id: "sleep_stopped_working", label: "Sleep has stopped working", keywords: ["sleep", "insomnia", "can't sleep", "awake at night"] },
  { id: "anger_dont_know", label: "I have anger I don't know what to do with", keywords: ["angry", "anger", "rage", "furious", "irritated"] },
  { id: "not_feeling_like_myself", label: "I'm not feeling like myself", keywords: ["not myself", "lost myself", "don't feel like me"] },
  { id: "struggling_to_cope", label: "I'm struggling to cope", keywords: ["struggling", "can't cope", "barely coping"] },
  { id: "feel_lonely", label: "I feel lonely", keywords: ["lonely", "alone", "isolated"] },
  { id: "dont_feel_understood", label: "I don't feel understood", keywords: ["misunderstood", "no one gets me", "not understood"] },
  { id: "conflict_with_family", label: "Conflict with family", keywords: ["family", "mum", "mom", "dad", "sister", "brother", "argument with family"] },
  { id: "breakup_or_divorce", label: "A breakup or divorce", keywords: ["breakup", "broke up", "divorce", "ex", "separated"] },
  { id: "unsure_about_partner", label: "A partner I'm not sure about", keywords: ["partner", "boyfriend", "girlfriend", "husband", "wife", "relationship doubt"] },
  { id: "caring_for_someone", label: "Caring for someone who's struggling", keywords: ["caring for", "carer", "caregiver", "looking after"] },
  { id: "grieving_someone", label: "I'm grieving someone or something", keywords: ["grief", "grieving", "passed away", "died", "loss"] },
  { id: "a_diagnosis", label: "A diagnosis (mine or someone I love)", keywords: ["diagnosis", "diagnosed", "illness", "chronic", "condition"] },
  { id: "parent_ageing_or_dying", label: "A parent ageing or dying", keywords: ["parent dying", "ageing parent", "aging parent", "elderly parent"] },
  { id: "imposter_syndrome", label: "Imposter syndrome", keywords: ["imposter", "fraud", "don't deserve"] },
  { id: "not_good_enough", label: "I don't feel good enough", keywords: ["not good enough", "not enough", "worthless"] },
  { id: "low_confidence", label: "My confidence is low", keywords: ["confidence", "self-esteem", "insecure"] },
  { id: "comparing_myself", label: "I'm constantly comparing myself to others", keywords: ["comparing", "compare myself", "everyone else"] },
  { id: "too_hard_on_myself", label: "I'm too hard on myself", keywords: ["hard on myself", "self-critical", "beating myself"] },
  { id: "feel_lost", label: "I feel lost", keywords: ["lost", "no direction", "adrift"] },
  { id: "body_image", label: "Body image", keywords: ["body", "weight", "appearance", "ugly", "fat"] },
  { id: "money_stress", label: "Money stress", keywords: ["money", "broke", "debt", "bills", "finances"] },
  { id: "work_stressing_me", label: "Work is stressing me out", keywords: ["work stress", "job stress", "work is", "stressed at work"] },
  { id: "hate_my_job", label: "I hate my job", keywords: ["hate my job", "hate work", "bad job"] },
  { id: "toxic_workplace", label: "A toxic workplace", keywords: ["toxic", "boss", "manager", "workplace"] },
  { id: "trapped_in_work", label: "Feeling trapped in my work", keywords: ["trapped", "stuck in job"] },
  { id: "struggling_motivation", label: "I'm struggling with motivation", keywords: ["motivation", "unmotivated", "can't start"] },
  { id: "childhood_still_affects", label: "Childhood that still affects me", keywords: ["childhood", "growing up", "as a child"] },
  { id: "cant_let_something_go", label: "I can't let something go", keywords: ["let go", "let it go", "can't move on", "hold on to"] },
  { id: "replaying_things", label: "I keep replaying things in my head", keywords: ["replaying", "keep thinking about", "going over"] },
  { id: "repeating_patterns", label: "Patterns I keep repeating", keywords: ["pattern", "keep doing", "same mistakes"] },
  { id: "difficult_decision", label: "I'm facing a difficult decision", keywords: ["decision", "decide", "choose between"] },
  { id: "uncertain_about_future", label: "I feel uncertain about the future", keywords: ["uncertain", "future", "what's next", "don't know what"] },
  { id: "everything_changing_at_once", label: "Everything is changing at once", keywords: ["everything changing", "all at once", "so much change"] },
  { id: "ashamed_of_something", label: "I'm ashamed of something", keywords: ["ashamed", "shame", "embarrassed"] },
  { id: "carrying_a_secret", label: "I'm carrying a secret", keywords: ["secret", "haven't told"] },
  { id: "alone_in_this", label: "I feel alone in this", keywords: ["alone in", "no one knows", "by myself"] },
];

// onboarding_goals legacy id → taxonomy id
const GOAL_MAP: Record<string, string> = {
  anxiety: "cant_switch_mind_off",
  stress: "burnt_out",
  depression: "everything_too_much",
  relationships: "unsure_about_partner",
  self_worth: "not_good_enough",
  focus: "cant_switch_mind_off",
  life_transitions: "everything_changing_at_once",
  sleep: "sleep_stopped_working",
  grief: "grieving_someone",
  anger: "anger_dont_know",
  loneliness: "feel_lonely",
  motivation: "struggling_motivation",
  confidence: "low_confidence",
};

interface Scored {
  id: string;
  label: string;
  score: number;
  reasons: string[];
}

function bump(map: Map<string, Scored>, id: string, points: number, reason: string) {
  const item = TAXONOMY.find((t) => t.id === id);
  if (!item) return;
  const cur = map.get(id) ?? { id, label: item.label, score: 0, reasons: [] };
  cur.score += points;
  if (!cur.reasons.includes(reason)) cur.reasons.push(reason);
  map.set(id, cur);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: userData } = await verifyJwt(req.headers.get('Authorization'));
    const userId = userData?.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rl = await checkRateLimit(`suggest-focus-areas:user:${userId}`, 30, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    const [profileRes, checkInsRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("onboarding_goals")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("check_ins")
        .select("feeling_tags, reflection_text, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    const scored = new Map<string, Scored>();

    // 1) onboarding goals → direct map
    const goals = (profileRes.data?.onboarding_goals as string[] | null) ?? [];
    goals.forEach((g) => {
      const mapped = GOAL_MAP[g];
      if (mapped) bump(scored, mapped, 3, "from your onboarding answers");
    });

    // 2) check-in signals
    const checkIns = (checkInsRes.data ?? []) as any[];
    const feelingCounts = new Map<string, number>();
    const reflectionBlob = checkIns
      .map((c) => (c.reflection_text || "").toString().toLowerCase())
      .join(" \n ");

    checkIns.forEach((c) => {
      const tags = Array.isArray(c.feeling_tags) ? c.feeling_tags : [];
      tags.forEach((t: string) => {
        const k = (t || "").toString().toLowerCase();
        feelingCounts.set(k, (feelingCounts.get(k) ?? 0) + 1);
      });
    });

    TAXONOMY.forEach((item) => {
      // feeling-tag matches (each occurrence = 1 point, capped)
      let tagHits = 0;
      item.keywords.forEach((kw) => {
        const k = kw.toLowerCase();
        feelingCounts.forEach((count, tag) => {
          if (tag.includes(k) || k.includes(tag)) tagHits += count;
        });
      });
      if (tagHits > 0) {
        bump(
          scored,
          item.id,
          Math.min(tagHits, 4),
          `came up in ${tagHits} recent check-in${tagHits === 1 ? "" : "s"}`,
        );
      }

      // reflection text matches
      let textHits = 0;
      item.keywords.forEach((kw) => {
        if (reflectionBlob.includes(kw.toLowerCase())) textHits += 1;
      });
      if (textHits > 0) {
        bump(scored, item.id, Math.min(textHits, 3), "mentioned in recent reflections");
      }
    });

    const suggestions = Array.from(scored.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((s) => ({
        id: s.id,
        label: s.label,
        reason: s.reasons[0] ?? "based on your activity",
      }));

    return new Response(JSON.stringify({ suggestions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e) {
    console.error("suggest-focus-areas error", e);
    return new Response(JSON.stringify({ error: "internal_error", suggestions: [] }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
