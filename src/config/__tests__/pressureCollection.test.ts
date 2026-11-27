import { describe, it, expect } from 'vitest';
import { LIBRARY_SUBTOPICS, guidesInCategory, subtopicFor } from '../libraryGuides';

describe('Pressure and overload collection', () => {
  const guides = guidesInCategory('pressure-and-overload');
  it('places every guide under a listed subtopic', () => {
    const subs = LIBRARY_SUBTOPICS['pressure-and-overload']!;
    for (const g of guides) expect(subs).toContain(subtopicFor(g, 'pressure-and-overload'));
  });
  it('gives every subtopic at least one guide with something to do', () => {
    for (const s of LIBRARY_SUBTOPICS['pressure-and-overload']!) {
      expect(guides.some((g) => subtopicFor(g, 'pressure-and-overload') === s && g.tryIt)).toBe(true);
    }
  });
  it('reuses existing perfectionism, procrastination and burnout guides', () => {
    const ids = guides.map((g) => g.id);
    expect(ids).toEqual(expect.arrayContaining(['perfectionism', 'procrastination', 'burnout-rest']));
  });
});
