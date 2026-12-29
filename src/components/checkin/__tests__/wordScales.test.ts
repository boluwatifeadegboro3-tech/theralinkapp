import { describe, expect, it } from 'vitest';
import { LOW_MOOD_TOPIC_THRESHOLD } from '@/lib/sessionTopics';
import { closestChoice, WORD_SCALES, wordChoices } from '../wordScales';

const files = import.meta.glob('../../../i18n/locales/*/dashboard.json', { eager: true, import: 'default' }) as Record<string, {
  checkInFlow: { words: Record<string, string[]>; vitals: { energyOptions: string[] } };
}>;
const feeling = wordChoices('feeling', ['Very good', 'Good', 'Okay', 'Not good', 'Very hard']);

describe('check-in words', () => {
  it('every language has five different words for each question', () => {
    expect(Object.keys(files).length).toBeGreaterThan(30);
    for (const [file, { checkInFlow }] of Object.entries(files)) {
      for (const scale of Object.keys(WORD_SCALES)) {
        const words = scale === 'energy' ? checkInFlow.vitals.energyOptions : checkInFlow.words[scale];
        expect(new Set(words).size, `${file} ${scale}`).toBe(5);
      }
    }
  });

  it('shows an earlier 0-10 rating as its nearest word, never as better than it was', () => {
    expect(closestChoice(feeling, 7)?.label).toBe('Good');
    expect(closestChoice(feeling, 4)?.label).toBe('Not good');
    expect(closestChoice(feeling, 0)?.label).toBe('Very hard');
    expect(closestChoice(feeling, null)).toBeNull();
  });

  it('counts the two hardest words, and only those, as a hard day', () => {
    expect(feeling.filter((c) => c.value <= LOW_MOOD_TOPIC_THRESHOLD).map((c) => c.label)).toEqual(['Not good', 'Very hard']);
  });

  it('lists energy from highest to lowest', () => {
    expect(wordChoices('energy', ['a', 'b', 'c', 'd', 'e']).map((c) => c.value)).toEqual([5, 4, 3, 2, 1]);
  });
});
