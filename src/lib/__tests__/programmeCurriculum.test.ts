import { describe, expect, it } from 'vitest';
import { PROGRAMME_CURRICULUM, expandMatchedCurriculum } from '../programmeCurriculum';
import { LIBRARY_GUIDES } from '@/config/libraryGuides';

describe('remaining programme curriculum', () => {
  const entries = Object.entries(PROGRAMME_CURRICULUM);
  it('assigns readings to all 292 remaining published modules without inventing new modules', () => {
    expect(entries).toHaveLength(292);
    expect(new Set(entries.map(([, module]) => module.programme)).size).toBe(38);
    expect(entries.filter(([, module]) => module.courseIntroduction)).toHaveLength(38);
  });

  for (const [id, module] of entries) {
    it(`preserves the lesson positions and existing practices in ${id}`, () => {
      const original = {
        lessons: module.lessons.map((lesson, index) => ({ number: index + 1, title: lesson.title, content: ['Existing authored paragraph.', 'A second paragraph.'], exercise: index === 1 ? { name: 'Owned practice', instructions: ['Keep the genuine instruction'] } : null })),
        references: [{ citation: 'Existing citation', url: 'https://example.org/reference' }],
      };
      const result = JSON.parse(expandMatchedCurriculum(id, module.moduleTitle, JSON.stringify(original)) ?? '{}');
      expect(result.lessons.map((lesson: { number: number }) => lesson.number)).toEqual(original.lessons.map(lesson => lesson.number));
      expect(result.lessons.map((lesson: { exercise: unknown }) => lesson.exercise)).toEqual(original.lessons.map(lesson => lesson.exercise));
      expect(result.references).toContainEqual(original.references[0]);
      for (const lesson of module.lessons) {
        expect(lesson.readings.length).toBeGreaterThan(0);
        for (const reading of lesson.readings) {
          const guide = LIBRARY_GUIDES.find(guide => guide.id === reading.guideId);
          expect(guide?.sections[reading.sectionIndex]).toBeDefined();
        }
      }
      // Reopening/reapplying cannot duplicate the appended readings or citations.
      expect(expandMatchedCurriculum(id, module.moduleTitle, JSON.stringify(result))).toBe(JSON.stringify(result));
    });
  }

  it('never expands a renamed module, unknown module or changed lesson identity', () => {
    const [id, module] = entries[0];
    const content = JSON.stringify({ lessons: [{ title: 'A different specialist lesson', content: 'Existing lesson', exercise: null }], references: [] });
    expect(expandMatchedCurriculum('unknown-id', module.moduleTitle, content)).toBeUndefined();
    expect(expandMatchedCurriculum(id, 'Renamed module', content)).toBeUndefined();
    expect(JSON.parse(expandMatchedCurriculum(id, module.moduleTitle, content) ?? '{}').lessons).toEqual(JSON.parse(content).lessons);
  });
});