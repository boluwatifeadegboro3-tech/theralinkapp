// Maps a notice_key (from useTheralinkNotices + generate-proactive-insights)
// to a wellbeing_dimensions row so the notice card can pull relevant
// insight_actions and so intervention outcomes log against the right dimension.

export type Direction = "improving" | "stable" | "worsening";

export interface NoticeMapping {
  dimension: string;
  direction: Direction;
}

const STATIC_MAP: Record<string, NoticeMapping> = {
  // Server-generated (generate-proactive-insights)
  mood_declining: { dimension: "mood", direction: "worsening" },
  stress_rising: { dimension: "stress", direction: "worsening" },
  sleep_worsening: { dimension: "sleep", direction: "worsening" },
  anxiety_rising: { dimension: "anxiety", direction: "worsening" },
  overthinking_pattern: { dimension: "overthinking", direction: "worsening" },
  burnout_signal: { dimension: "burnout", direction: "worsening" },

  // Client-derived (useTheralinkNotices static keys)
  "week-heavier": { dimension: "mood", direction: "worsening" },
  "night-shift": { dimension: "sleep", direction: "worsening" },
  "calmer-after-journaling": { dimension: "reflection_consistency", direction: "improving" },
  "consistency-uptick": { dimension: "reflection_consistency", direction: "improving" },
  "lighter-language": { dimension: "mood", direction: "improving" },
};

// Tag → dimension for `theme-weighing-<tag>` and `theme-fading-<tag>` keys.
const TAG_TO_DIMENSION: Record<string, string> = {
  overwhelm: "stress", overwhelmed: "stress", stressed: "stress", stress: "stress",
  anxious: "anxiety", anxiety: "anxiety", panic: "anxiety",
  ruminating: "overthinking", rumination: "overthinking", overthinking: "overthinking",
  sad: "mood", low: "mood", hopeless: "mood",
  exhausted: "burnout", tired: "burnout", drained: "burnout", burnout: "burnout",
  numb: "emotional_regulation", disconnected: "emotional_regulation",
  angry: "emotional_regulation", irritated: "emotional_regulation",
  lonely: "social_connection", alone: "social_connection",
};

export function mapNoticeToDimension(noticeKey: string): NoticeMapping | null {
  if (STATIC_MAP[noticeKey]) return STATIC_MAP[noticeKey];

  const weighing = noticeKey.match(/^theme-weighing-(.+)$/);
  if (weighing) {
    const dim = TAG_TO_DIMENSION[weighing[1]];
    if (dim) return { dimension: dim, direction: "worsening" };
  }
  const fading = noticeKey.match(/^theme-fading-(.+)$/);
  if (fading) {
    const dim = TAG_TO_DIMENSION[fading[1]];
    if (dim) return { dimension: dim, direction: "improving" };
  }
  return null;
}
