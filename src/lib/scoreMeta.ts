/**
 * One place that defines what every score in Theralink means, which
 * direction is good, and how to say it in plain English. Every screen that
 * shows a number should use this so a person never has to guess whether a
 * high number is good or bad.
 */

export type MetricKey =
  | 'mood'
  | 'stress'
  | 'sleep'
  | 'energy'
  | 'phq9'
  | 'gad7'
  | 'who5'
  | 'wellbeing';

export type Direction = 'higher_better' | 'lower_better';

export interface Band {
  /** Inclusive upper bound of this band. */
  max: number;
  label: string;
  /** true when landing in this band is a good place to be */
  good: boolean;
}

export interface MetricMeta {
  key: MetricKey;
  label: string;
  /** Short hint shown next to any number, e.g. "Higher = more stress". */
  hint: string;
  direction: Direction;
  min: number;
  max: number;
  bands: Band[];
  /** Optional unit suffix for display. */
  unit?: string;
}

const scale10 = (good: 'higher' | 'lower'): Band[] =>
  good === 'higher'
    ? [
        { max: 3, label: 'low', good: false },
        { max: 5, label: 'below average', good: false },
        { max: 7, label: 'okay', good: true },
        { max: 10, label: 'good', good: true },
      ]
    : [
        { max: 3, label: 'low', good: true },
        { max: 5, label: 'moderate', good: true },
        { max: 7, label: 'high', good: false },
        { max: 10, label: 'very high', good: false },
      ];

/** Sleep and energy are captured on a 1-5 scale in the check-in. */
const scale5: Band[] = [
  { max: 1, label: 'poor', good: false },
  { max: 2, label: 'low', good: false },
  { max: 3, label: 'okay', good: true },
  { max: 4, label: 'good', good: true },
  { max: 5, label: 'great', good: true },
];

export const METRICS: Record<MetricKey, MetricMeta> = {
  mood: {
    key: 'mood',
    label: 'Mood',
    hint: 'Higher = better mood',
    direction: 'higher_better',
    min: 1,
    max: 10,
    bands: scale10('higher'),
  },
  stress: {
    key: 'stress',
    label: 'Stress',
    hint: 'Higher = more stress',
    direction: 'lower_better',
    min: 1,
    max: 10,
    bands: scale10('lower'),
  },
  sleep: {
    key: 'sleep',
    label: 'Sleep',
    hint: 'Logged 1-5. Higher = better sleep',
    direction: 'higher_better',
    min: 1,
    max: 5,
    bands: scale5,
  },
  energy: {
    key: 'energy',
    label: 'Energy',
    hint: 'Logged 1-5. Higher = more energy',
    direction: 'higher_better',
    min: 1,
    max: 5,
    bands: scale5,
  },
  phq9: {
    key: 'phq9',
    label: 'PHQ-9 · depression',
    hint: 'Higher = more symptoms',
    direction: 'lower_better',
    min: 0,
    max: 27,
    bands: [
      { max: 4, label: 'minimal', good: true },
      { max: 9, label: 'mild', good: true },
      { max: 14, label: 'moderate', good: false },
      { max: 19, label: 'moderately severe', good: false },
      { max: 27, label: 'severe', good: false },
    ],
  },
  gad7: {
    key: 'gad7',
    label: 'GAD-7 · anxiety',
    hint: 'Higher = more symptoms',
    direction: 'lower_better',
    min: 0,
    max: 21,
    bands: [
      { max: 4, label: 'minimal', good: true },
      { max: 9, label: 'mild', good: true },
      { max: 14, label: 'moderate', good: false },
      { max: 21, label: 'severe', good: false },
    ],
  },
  who5: {
    key: 'who5',
    label: 'WHO-5 · wellbeing',
    hint: 'Higher = better wellbeing',
    direction: 'higher_better',
    min: 0,
    max: 100,
    bands: [
      { max: 28, label: 'poor', good: false },
      { max: 50, label: 'low', good: false },
      { max: 75, label: 'moderate', good: true },
      { max: 100, label: 'good', good: true },
    ],
  },
  wellbeing: {
    key: 'wellbeing',
    label: 'Wellbeing score',
    hint: 'Higher = better overall',
    direction: 'higher_better',
    min: 0,
    max: 100,
    bands: [
      { max: 39, label: 'struggling', good: false },
      { max: 59, label: 'finding your feet', good: false },
      { max: 79, label: 'steady', good: true },
      { max: 100, label: 'strong', good: true },
    ],
  },
};

export function bandFor(key: MetricKey, value: number): Band {
  const meta = METRICS[key];
  return meta.bands.find((b) => value <= b.max) ?? meta.bands[meta.bands.length - 1];
}

/** Is a change in this metric an improvement? */
export function changeIsGood(key: MetricKey, delta: number): boolean | null {
  if (delta === 0) return null;
  const better = METRICS[key].direction === 'higher_better' ? delta > 0 : delta < 0;
  return better;
}

/** Plain-English sentence for a change, e.g. "4 lower than last month — improving". */
export function changePhrase(key: MetricKey, delta: number, periodLabel: string): string {
  if (delta === 0) return `No change since ${periodLabel}`;
  const abs = Math.abs(Math.round(delta * 10) / 10);
  const wordDir = delta > 0 ? 'higher' : 'lower';
  const good = changeIsGood(key, delta);
  return `${abs} ${wordDir} than ${periodLabel} — ${good ? 'improving' : 'harder'}`;
}

/** Short chip text, e.g. "↓4 since last month". */
export function changeChip(delta: number, periodLabel: string): string {
  const abs = Math.abs(Math.round(delta * 10) / 10);
  return `${delta > 0 ? '↑' : '↓'}${abs} since ${periodLabel}`;
}

/** Human word for a 1-10 style value, used in the "today" stats row. */
export function plainValue(key: MetricKey, value: number | null): string {
  if (value == null) return 'Not logged';
  if (key === 'mood') {
    if (value >= 8) return 'Great';
    if (value >= 6) return 'Good';
    if (value >= 4) return 'Okay';
    if (value >= 3) return 'Low';
    return 'Very low';
  }
  if (key === 'stress') {
    if (value >= 8) return 'Very high';
    if (value >= 6) return 'High';
    if (value >= 4) return 'Moderate';
    return 'Low';
  }
  if (key === 'sleep') {
    if (value >= 5) return 'Restful';
    if (value >= 4) return 'Good';
    if (value >= 3) return 'Okay';
    if (value >= 2) return 'Broken';
    return 'Poor';
  }
  if (key === 'energy') {
    if (value >= 5) return 'Full';
    if (value >= 4) return 'Good';
    if (value >= 3) return 'Okay';
    if (value >= 2) return 'Low';
    return 'Running on empty';
  }
  return `${value}/${METRICS[key].max}`;
}
