import { describe, expect, it } from 'vitest';
import { STRESS_READS } from '../stressReads';
import { RELATIONSHIP_READS } from '../relationshipReads';
import { LIBRARY_GUIDES } from '../libraryGuides';
import { MERGED_READS } from '@/lib/retired';
import { HUMAN_WELLBEING_MAP } from '../humanWellbeingMap';

const words = (id: string) => {
  const guide = LIBRARY_GUIDES.find((g) => g.id === id)!;
  return guide.sections.map((s) => `${s.heading} ${s.body}`).join(' ').split(/\s+/).length;
};

/** Areas whose overview gave way to a fuller read. */
const AREAS = HUMAN_WELLBEING_MAP.filter((a) => !MERGED_READS[`wellbeing-${a.id}`] && ![...STRESS_READS, ...RELATIONSHIP_READS].some((read) => read.id === `wellbeing-${a.id}`));

describe('Library depth', () => {
  it('has no thin reads', () => {
    expect(LIBRARY_GUIDES.filter((g) => words(g.id) < 600).map((g) => g.id)).toEqual([]);
  });

  it.each(AREAS.map((a) => a.id))('%s opens with a real summary and ends with choosing support', (area) => {
    const guide = LIBRARY_GUIDES.find((g) => g.id === `wellbeing-${area}`)!;
    expect(guide.summary).not.toContain(' · ');
    expect(guide.sections.some((s) => s.heading === 'What the research says')).toBe(true);
    expect(guide.sections[guide.sections.length - 1].heading).toBe('Choosing the right support');
  });
});
