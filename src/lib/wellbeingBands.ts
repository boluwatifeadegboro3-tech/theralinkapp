import type { TFunction } from 'i18next';

export type WellbeingBand = 'struggling' | 'gettingBy' | 'doingWell';

/**
 * Cutoffs mirror the ones already established elsewhere in this app for the
 * 0-10 per-area scale — `progress.areaDetail.dayScoreExplainer` already
 * tells users "better days score 7 or above, difficult days score below 4",
 * and `useWellbeingAreas.ts`'s `directionFor()` treats <4 as needing
 * attention and >=6 as stable. Scaled proportionally for the 0-100
 * `wellbeingScore` (7/10 -> 70, 4/10 -> 40).
 */
export function bandFor10(score: number): WellbeingBand {
  if (score < 4) return 'struggling';
  if (score < 7) return 'gettingBy';
  return 'doingWell';
}

export function bandFor100(score: number): WellbeingBand {
  if (score < 40) return 'struggling';
  if (score < 70) return 'gettingBy';
  return 'doingWell';
}

export function bandLabel(t: TFunction, band: WellbeingBand): string {
  if (band === 'struggling') return t('dashboard:wellbeingBand.struggling');
  if (band === 'gettingBy') return t('dashboard:wellbeingBand.gettingBy');
  return t('dashboard:wellbeingBand.doingWell');
}

/** Pill styling for light/cream cards — same palette as useWellbeingAreas.ts's directionStyle(). */
export function bandStyle(band: WellbeingBand) {
  if (band === 'doingWell') return { background: 'var(--positive-bg)', border: '1px solid var(--positive-border)', color: 'var(--positive-fg)' };
  if (band === 'struggling') return { background: 'var(--negative-bg)', border: '1px solid var(--negative-border)', color: 'var(--negative-fg)' };
  return { background: 'hsl(var(--cream))', border: '1px solid var(--neutral-divider)', color: 'hsl(var(--foreground))' };
}

export function bandLegend100(t: TFunction): string {
  return t('dashboard:wellbeingBand.legend100');
}

export function bandLegend10(t: TFunction): string {
  return t('dashboard:wellbeingBand.legend10');
}
