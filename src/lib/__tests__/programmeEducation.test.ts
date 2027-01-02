import { describe, expect, it } from 'vitest';
import { expandProgrammeEducation } from '../programmeEducation';

describe('programme education', () => {
  const original = JSON.stringify({ lessons: [{ title: 'Understand', number: 1, content: 'A short introduction.', exercise: { name: 'Generic exercise', instructions: ['Do something'] } }, { title: 'Practise', number: 2, content: 'A specific practice.', exercise: { name: 'Worry window', instructions: ['Choose a time'] } }] });
  it('expands the named lesson with referenced topic-specific learning without moving pages', () => {
    const expanded = JSON.parse(expandProgrammeEducation('Day 4: A worry window', original));
    expect(expanded.lessons.map((lesson: { number: number }) => lesson.number)).toEqual([1, 2]);
    expect(expanded.lessons[0].content).toContain('Further understanding: How to stop worrying so much');
    expect(expanded.lessons[0].content).toContain('Two kinds of worry');
    expect(expanded.references.length).toBeGreaterThan(0);
  });
  it('does not manufacture an exercise on an educational page', () => {
    const expanded = JSON.parse(expandProgrammeEducation('Day 4: A worry window', original));
    expect(expanded.lessons[0].exercise).toBeNull();
    expect(expanded.lessons[1].exercise.name).toBe('Worry window');
  });
  it('never guesses learning material for an unmatched module', () => {
    expect(expandProgrammeEducation('A specialist module needing review', original)).toBe(original);
  });
});