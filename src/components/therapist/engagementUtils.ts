/**
 * Engagement score calculation for therapist client cards.
 *
 * Score is 0-100, mapped to: High (≥65) | Medium (35-64) | Low (<35)
 *
 * Three equally-weighted factors (each 0-33.3):
 *  1. Check-in frequency  — how many check ins in the last 14 days (max 7 = full score)
 *  2. Assignment completion rate — completed / total (or neutral 50% if no assignments)
 *  3. Recency — days since last check in (0 days = full, ≥14 days = 0)
 */

export type EngagementLevel = 'high' | 'medium' | 'low';

export interface EngagementResult {
  level: EngagementLevel;
  score: number;
}

const WEIGHT = 100 / 3;

export function computeEngagement(params: {
  checkInCount14Days: number;  // check ins in last 14 days
  completedAssignments: number;
  totalAssignments: number;
  daysSinceLastCheckIn: number | null; // null = never checked in
}): EngagementResult {
  const { checkInCount14Days, completedAssignments, totalAssignments, daysSinceLastCheckIn } = params;

  // 1. Frequency score (0-33.3): 7+ check ins in 14 days = full
  const frequencyScore = Math.min(checkInCount14Days / 7, 1) * WEIGHT;

  // 2. Completion score (0-33.3): no assignments → neutral 50%
  const completionRate = totalAssignments > 0
    ? completedAssignments / totalAssignments
    : 0.5;
  const completionScore = completionRate * WEIGHT;

  // 3. Recency score (0-33.3): 0 days = full, 14+ = zero
  const recencyScore = daysSinceLastCheckIn === null
    ? 0
    : Math.max(0, (14 - daysSinceLastCheckIn) / 14) * WEIGHT;

  const total = Math.round(frequencyScore + completionScore + recencyScore);

  const level: EngagementLevel =
    total >= 65 ? 'high' :
    total >= 35 ? 'medium' :
    'low';

  return { level, score: total };
}
