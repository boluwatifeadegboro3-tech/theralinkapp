// Shared analyzer that maps aggregated signals into wellbeing_dimensions rows.
// Called from update-intelligence-profile after the profile row is upserted.
//
// Guardrails (from plan):
// - Deterministic only. No LLM invention.
// - A dimension is written ONLY when signal_count >= threshold.
// - Confidence reflects sample size, capped at 1.0.

// deno-lint-ignore no-explicit-any
type SupabaseLike = any;

const MIN_SIGNALS = 4;

interface AggregateInput {
  user_id: string;
  avg_mood_30d: number | null;
  avg_stress_30d: number | null;
  avg_sleep_30d: number | null;
  mood_trend_14d: "improving" | "declining" | "stable" | null;
  stress_trend_14d: "improving" | "declining" | "stable" | null;
  sleep_trend_14d: "improving" | "declining" | "stable" | null;
  checkin_count_30d: number;
  checkin_streak_days: number;
  dominant_tags_30d: Array<{ tag: string; count: number }>;
  focus_completion_rate_14d: number | null;
}

type Direction = "improving" | "stable" | "worsening";

function directionFromTrend(t: string | null): Direction {
  if (t === "improving") return "improving";
  if (t === "declining") return "worsening";
  return "stable";
}

// Map 1-10 average to a 0-100 status score. Higher = better.
function moodToScore(m: number | null): number | null {
  if (m == null) return null;
  return Math.round(Math.max(0, Math.min(10, m)) * 10);
}
function stressToScore(s: number | null): number | null {
  if (s == null) return null;
  // Higher stress = worse, invert.
  return Math.round((10 - Math.max(0, Math.min(10, s))) * 10);
}
function sleepToScore(h: number | null): number | null {
  if (h == null) return null;
  // Optimal ~7.5h; drop off either side.
  const diff = Math.abs(h - 7.5);
  return Math.round(Math.max(0, 100 - diff * 15));
}

interface DimRow {
  dimension: string;
  status_score: number | null;
  direction: Direction | null;
  confidence: number;
  signal_count: number;
  evidence: Array<{ source: string; metric: string; value: unknown }>;
}

function tagCount(tags: Array<{ tag: string; count: number }>, needles: string[]): number {
  const set = new Set(needles);
  return tags.filter((t) => set.has(t.tag)).reduce((s, t) => s + t.count, 0);
}

export function analyzeDimensions(input: AggregateInput): DimRow[] {
  const rows: DimRow[] = [];
  const n = input.checkin_count_30d;
  const conf = Math.min(1, n / 20);

  // MOOD
  if (n >= MIN_SIGNALS && input.avg_mood_30d != null) {
    rows.push({
      dimension: "mood",
      status_score: moodToScore(input.avg_mood_30d),
      direction: directionFromTrend(input.mood_trend_14d),
      confidence: conf,
      signal_count: n,
      evidence: [
        { source: "check_ins", metric: "avg_mood_30d", value: input.avg_mood_30d },
        { source: "check_ins", metric: "mood_trend_14d", value: input.mood_trend_14d },
      ],
    });
  }

  // STRESS
  if (n >= MIN_SIGNALS && input.avg_stress_30d != null) {
    rows.push({
      dimension: "stress",
      status_score: stressToScore(input.avg_stress_30d),
      direction: directionFromTrend(input.stress_trend_14d),
      confidence: conf,
      signal_count: n,
      evidence: [
        { source: "check_ins", metric: "avg_stress_30d", value: input.avg_stress_30d },
        { source: "check_ins", metric: "stress_trend_14d", value: input.stress_trend_14d },
      ],
    });
  }

  // SLEEP
  if (n >= MIN_SIGNALS && input.avg_sleep_30d != null) {
    rows.push({
      dimension: "sleep",
      status_score: sleepToScore(input.avg_sleep_30d),
      direction: directionFromTrend(input.sleep_trend_14d),
      confidence: conf,
      signal_count: n,
      evidence: [
        { source: "check_ins", metric: "avg_sleep_30d", value: input.avg_sleep_30d },
        { source: "check_ins", metric: "sleep_trend_14d", value: input.sleep_trend_14d },
      ],
    });
  }

  // ANXIETY (from feeling tags)
  const anxietyCount = tagCount(input.dominant_tags_30d, [
    "anxious", "anxiety", "worried", "worry", "nervous", "panic", "overwhelmed", "overwhelm",
  ]);
  if (anxietyCount >= MIN_SIGNALS) {
    rows.push({
      dimension: "anxiety",
      status_score: Math.max(0, 100 - anxietyCount * 5),
      direction: null,
      confidence: Math.min(1, anxietyCount / 12),
      signal_count: anxietyCount,
      evidence: [{ source: "check_ins.feeling_tags", metric: "anxiety_hits_30d", value: anxietyCount }],
    });
  }

  // OVERTHINKING
  const overCount = tagCount(input.dominant_tags_30d, ["racing", "rumination", "overthinking", "spiraling"]);
  if (overCount >= MIN_SIGNALS) {
    rows.push({
      dimension: "overthinking",
      status_score: Math.max(0, 100 - overCount * 6),
      direction: null,
      confidence: Math.min(1, overCount / 10),
      signal_count: overCount,
      evidence: [{ source: "check_ins.feeling_tags", metric: "overthinking_hits_30d", value: overCount }],
    });
  }

  // ENERGY / BURNOUT proxy
  const burnCount = tagCount(input.dominant_tags_30d, ["exhausted", "burnout", "tired", "drained"]);
  if (burnCount >= MIN_SIGNALS) {
    rows.push({
      dimension: "burnout",
      status_score: Math.max(0, 100 - burnCount * 6),
      direction: null,
      confidence: Math.min(1, burnCount / 10),
      signal_count: burnCount,
      evidence: [{ source: "check_ins.feeling_tags", metric: "burnout_hits_30d", value: burnCount }],
    });
  }

  // REFLECTION CONSISTENCY
  if (n >= MIN_SIGNALS) {
    rows.push({
      dimension: "reflection_consistency",
      status_score: Math.min(100, Math.round((n / 30) * 100)),
      direction: null,
      confidence: 1,
      signal_count: n,
      evidence: [
        { source: "check_ins", metric: "checkin_count_30d", value: n },
        { source: "check_ins", metric: "checkin_streak_days", value: input.checkin_streak_days },
      ],
    });
  }

  // COPING USAGE (from focus completion)
  if (input.focus_completion_rate_14d != null) {
    rows.push({
      dimension: "coping_usage",
      status_score: Math.round(input.focus_completion_rate_14d * 100),
      direction: null,
      confidence: 0.6,
      signal_count: Math.max(1, Math.round(input.focus_completion_rate_14d * 10)),
      evidence: [{ source: "focus_recommendations", metric: "completion_rate_14d", value: input.focus_completion_rate_14d }],
    });
  }

  return rows;
}

const DIRECTION_LABEL: Record<Direction, string> = {
  improving: "improving",
  stable: "stable",
  worsening: "needs attention",
};

export async function writeDimensions(
  supabase: SupabaseLike,
  userId: string,
  input: AggregateInput,
): Promise<{ written: number; milestones: number }> {
  const rows = analyzeDimensions(input);
  if (rows.length === 0) return { written: 0, milestones: 0 };

  // Fetch prior directions so we can log a milestone when direction flips.
  const { data: prior } = await supabase
    .from("wellbeing_dimensions")
    .select("dimension, direction")
    .eq("user_id", userId);
  const priorMap = new Map<string, string | null>();
  for (const p of (prior ?? []) as Array<{ dimension: string; direction: string | null }>) {
    priorMap.set(p.dimension, p.direction);
  }

  const upserts = rows.map((r) => ({
    user_id: userId,
    dimension: r.dimension,
    status_score: r.status_score,
    direction: r.direction,
    confidence: r.confidence,
    signal_count: r.signal_count,
    evidence: r.evidence,
    last_updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("wellbeing_dimensions")
    .upsert(upserts, { onConflict: "user_id,dimension" });

  if (error) {
    console.warn("[wellbeing-dimensions] upsert failed", error);
    return { written: 0, milestones: 0 };
  }

  // Direction-change milestones. Only when confidence >= 0.4 and direction actually changed.
  const milestones = rows
    .filter((r) => r.direction && r.confidence >= 0.4)
    .filter((r) => priorMap.has(r.dimension) && priorMap.get(r.dimension) !== r.direction)
    .map((r) => ({
      user_id: userId,
      dimension: r.dimension,
      kind: "direction_change",
      title: `${r.dimension.replace(/_/g, " ")} is ${DIRECTION_LABEL[r.direction as Direction]}`,
      body: `Based on ${r.signal_count} recent signals.`,
      metadata: {
        from: priorMap.get(r.dimension),
        to: r.direction,
        status_score: r.status_score,
        confidence: r.confidence,
      },
      occurred_at: new Date().toISOString(),
    }));

  if (milestones.length > 0) {
    const { error: mErr } = await supabase.from("wellbeing_milestones").insert(milestones);
    if (mErr) console.warn("[wellbeing-dimensions] milestone insert failed", mErr);
  }

  return { written: rows.length, milestones: milestones.length };
}

