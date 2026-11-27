export { wellbeingScoreFor } from '../_shared/wellbeing-score.ts';
export interface CheckInRow { user_id: string; mood: number | null; reflection: string | null; created_at: string; mood_int: number | null; stress_int: number | null; sleep_quality_int: number | null; energy_level_int: number | null; wellbeing_inputs?: unknown }
