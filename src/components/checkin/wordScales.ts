/**
 * People answer a check-in in words. Each word is stored as a 0-10 rating, so
 * the database score, Progress and earlier check-ins keep working. The words
 * live in `checkInFlow.words.<scale>` in the same order as these values.
 */
export const WORD_SCALES = {
  feeling: [10, 8, 5, 3, 0],
  sleep: [10, 8, 5, 3, 0],
  functioning: [10, 8, 5, 3, 0],
  coping: [10, 8, 5, 3, 0],
  // Higher means more stressed, so this mirrors the others.
  stress: [0, 2, 5, 7, 10],
  // Energy is stored 1-5 and its words are written lowest first.
  energy: [1, 2, 3, 4, 5],
} as const;
export type WordScale = keyof typeof WORD_SCALES;

export interface WordChoice { label: string; value: number }

export function wordChoices(scale: WordScale, words: string[]): WordChoice[] {
  const choices = WORD_SCALES[scale].map((value, i) => ({ value, label: words[i] ?? '' }));
  // Every question lists the easiest answer first.
  return scale === 'energy' ? choices.reverse() : choices;
}

/** The word closest to a rating given earlier on a 0-10 scale. A tie goes to the harder word, so a hard day never looks better than it was. */
export function closestChoice(choices: WordChoice[], value: number | null): WordChoice | null {
  if (value === null) return null;
  return choices.reduce<WordChoice | null>((best, c) => (!best || Math.abs(c.value - value) <= Math.abs(best.value - value) ? c : best), null);
}
