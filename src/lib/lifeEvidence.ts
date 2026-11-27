import type { RealLifeItem } from '@/hooks/useRealLifeInsights';

/** Minimum separate days a person must have mentioned something before it is shown. */
export const MIN_MENTION_DAYS = 2;
/** Minimum separate check-in days before the Progress summary is shown. */
export const MIN_SUMMARY_DAYS = 5;
/** Minimum evidence-backed observations before "Your life" is shown at all. */
export const MIN_LIFE_ITEMS = 3;

/** Only things from the person's own words (not app activity), mentioned on at least two different days. */
export function fromOwnWords(items: RealLifeItem[] | undefined): RealLifeItem[] {
  return (items ?? []).filter((i) => i.kind === 'life' && new Set(i.dates.map((d) => d.slice(0, 10))).size >= MIN_MENTION_DAYS);
}

export function lifeReady(groups: Array<RealLifeItem[] | undefined>): boolean {
  return groups.reduce((n, g) => n + fromOwnWords(g).length, 0) >= MIN_LIFE_ITEMS;
}

/** Days with a real recorded mood, used to decide whether a summary is meaningful yet. */
export function summaryReady(daily: Array<{ value: number | null }>): boolean {
  return daily.filter((d) => typeof d.value === 'number').length >= MIN_SUMMARY_DAYS;
}
