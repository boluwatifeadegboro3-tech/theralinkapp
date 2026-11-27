/** Canonical self-report formula shared by browser and email functions. */
export const WELLBEING_DIMENSIONS = [
  { key: 'emotional', label: 'Emotional wellbeing', weight: 0.30 },
  { key: 'stress', label: 'Stress and overwhelm', weight: 0.25 },
  { key: 'sleep', label: 'Sleep and rest', weight: 0.20 },
  { key: 'functioning', label: 'Daily functioning', weight: 0.15 },
  { key: 'coping', label: 'Coping and resilience', weight: 0.10 },
] as const;
export type WellbeingKey = typeof WELLBEING_DIMENSIONS[number]['key'];
export type WellbeingInputs = Partial<Record<WellbeingKey, number | null>>;
export interface WellbeingRow { wellbeing_inputs?: unknown; created_at?: string | null }
export function dimensionScore(inputs: unknown, key: WellbeingKey): number | null {
  if (!inputs || typeof inputs !== 'object' || Array.isArray(inputs)) return null;
  const value = (inputs as WellbeingInputs)[key];
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 10) return null;
  return (key === 'stress' ? 10 - value : value) * 10;
}
export function calculateWellbeing(inputs: unknown): number | null {
  let score = 0;
  for (const { key, weight } of WELLBEING_DIMENSIONS) {
    const value = dimensionScore(inputs, key);
    if (value === null) return null;
    score += value * weight;
  }
  return Math.round(score + Number.EPSILON * 1000);
}
export function utcDay(date: string): string | null {
  const parsed = new Date(date);
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString().slice(0, 10) : null;
}
/** Each recorded day has equal weight, however many check-ins were made. */
export function wellbeingScoreFor(rows: WellbeingRow[]): number | null {
  const days = new Map<string, number[]>();
  rows.forEach((row, index) => {
    const score = calculateWellbeing(row.wellbeing_inputs);
    if (score === null) return;
    const day = row.created_at ? utcDay(row.created_at) : `entry-${index}`;
    if (!day) return;
    days.set(day, [...(days.get(day) ?? []), score]);
  });
  if (!days.size) return null;
  const daily = [...days.values()].map(values => values.reduce((a, b) => a + b, 0) / values.length);
  return Math.round(daily.reduce((a, b) => a + b, 0) / daily.length);
}