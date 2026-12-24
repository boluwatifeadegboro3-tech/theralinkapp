import { inEnglish, type Say } from '@/i18n/plain';
import { calculateWellbeing, dimensionScore, WELLBEING_DIMENSIONS, utcDay, wellbeingScoreFor, type WellbeingRow, type WellbeingKey } from '../../supabase/functions/_shared/wellbeing-score';
export { calculateWellbeing, dimensionScore, WELLBEING_DIMENSIONS, wellbeingScoreFor };
export type { WellbeingInputs, WellbeingKey } from '../../supabase/functions/_shared/wellbeing-score';
export const dayOffset = (day: string, offset: number) => new Date(Date.parse(`${day}T00:00:00Z`) + offset * 86400000).toISOString().slice(0, 10);
export function dailyWellbeing(rows: WellbeingRow[], end: string, days: number) {
  const grouped = new Map<string, WellbeingRow[]>();
  for (const row of rows) {
    const day = row.created_at && utcDay(row.created_at);
    if (day) grouped.set(day, [...(grouped.get(day) ?? []), row]);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = dayOffset(end, i - days + 1);
    const entries = grouped.get(date) ?? [];
    const complete = entries.filter(r => calculateWellbeing(r.wellbeing_inputs) !== null);
    const dimensions = Object.fromEntries(WELLBEING_DIMENSIONS.map(({ key }) => {
      const values = entries.map(r => dimensionScore(r.wellbeing_inputs, key)).filter((v): v is number => v !== null);
      return [key, values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null];
    })) as Record<WellbeingKey, number | null>;
    return { date, score: wellbeingScoreFor(entries), entries: complete.length, dimensions };
  });
}
export type WellbeingDay = ReturnType<typeof dailyWellbeing>[number];
export const average = (values: (number | null)[]) => {
  const real = values.filter((v): v is number => v !== null);
  return real.length ? Math.round(real.reduce((a, b) => a + b, 0) / real.length) : null;
};
export function wellbeingObservations(current: WellbeingDay[], previous: WellbeingDay[], say: Say = inEnglish) {
  const messages: string[] = [];
  for (const { key, label } of WELLBEING_DIMENSIONS) {
    const now = current.map(d => d.dimensions[key]).filter((v): v is number => v !== null);
    const before = previous.map(d => d.dimensions[key]).filter((v): v is number => v !== null);
    if (now.length < 3 || before.length < 3) continue;
    const a = average(now); const b = average(before);
    if (a === null || b === null) continue;
    const difference = a - b;
    const values = { area: say(label), recent: now.length, earlier: before.length };
    messages.push(Math.abs(difference) < 5
      ? say('{{area}}: fairly similar to the previous period (days recorded: {{recent}}, before that {{earlier}}).', values)
      : difference > 0
        ? say('{{area}}: a little easier than the previous period (days recorded: {{recent}}, before that {{earlier}}).', values)
        : say('{{area}}: more difficult than the previous period (days recorded: {{recent}}, before that {{earlier}}).', values));
  }
  return messages;
}
/** Associations require paired ratings on seven dates; never describe causes. */
export function wellbeingAssociations(days: WellbeingDay[], say: Say = inEnglish) {
  const results: string[] = [];
  for (const [a, b] of [['sleep', 'emotional'], ['stress', 'functioning']] as const) {
    const pairs = days.filter(d => d.dimensions[a] !== null && d.dimensions[b] !== null);
    if (pairs.length < 7) continue;
    const xs = pairs.map(d => d.dimensions[a] ?? 0); const ys = pairs.map(d => d.dimensions[b] ?? 0);
    const mx = xs.reduce((x,y) => x+y,0) / xs.length; const my = ys.reduce((x,y) => x+y,0) / ys.length;
    const covariance = xs.reduce((sum,x,i) => sum + (x-mx) * ((ys[i] ?? 0)-my),0);
    const denominator = Math.sqrt(xs.reduce((s,x) => s+(x-mx)**2,0) * ys.reduce((s,y) => s+(y-my)**2,0));
    if (!denominator || covariance / denominator < 0.6) continue;
    results.push(a === 'sleep'
      ? say('Across {{number}} recorded days, better sleep ratings tended to appear alongside better emotional wellbeing. This does not establish a cause.', { number: pairs.length })
      : say('Across {{number}} recorded days, lower stress ratings tended to appear alongside more manageable daily life. This does not establish a cause.', { number: pairs.length }));
  }
  return results;
}
export const WELLBEING_SUPPORT: Record<WellbeingKey, { title: string; href: string; reason: string }> = {
  emotional: { title: 'Talk with Thera', href: '/thera', reason: 'Some space for what you are feeling.' },
  stress: { title: 'A grounding pause', href: '/moments/ground', reason: 'Settle your body before deciding what comes next.' },
  sleep: { title: 'Sleep sounds', href: '/tools?view=sounds', reason: 'Gentle support for rest, without chasing a score.' },
  functioning: { title: 'Find one starting point', href: '/moments/feeling-stuck', reason: 'Choose a manageable step rather than a long list.' },
  coping: { title: 'Daily practice', href: '/tools?view=skills', reason: 'Explore a coping skill at your own pace.' },
};
/**
 * Complete sets of five ratings needed before a score is shown. The five
 * ratings are asked once a week (the weekly check-up rates the whole week),
 * so a single complete set is enough.
 */
export const MIN_SCORE_DAYS = 1;
/**
 * The Wellbeing score as shown to people: null until there are at least
 * MIN_SCORE_DAYS separate days with a complete set of ratings.
 */
export function shownWellbeingScore(rows: WellbeingRow[]): number | null {
  const days = new Set<string>();
  for (const row of rows) {
    if (calculateWellbeing(row.wellbeing_inputs) === null || !row.created_at) continue;
    const day = utcDay(row.created_at);
    if (day) days.add(day);
  }
  return days.size >= MIN_SCORE_DAYS ? wellbeingScoreFor(rows) : null;
}
