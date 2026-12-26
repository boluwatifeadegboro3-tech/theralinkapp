import { describe, expect, it } from 'vitest';
import { LIBRARY_GUIDES } from '../libraryGuides';
import { HUMAN_WELLBEING_MAP } from '../humanWellbeingMap';

const words = (id: string) => {
  const guide = LIBRARY_GUIDES.find((g) => g.id === id)!;
  return guide.sections.map((s) => `${s.heading} ${s.body}`).join(' ').split(/\s+/).length;
};

describe('Library depth', () => {
  it('has no thin reads', () => {
    expect(LIBRARY_GUIDES.filter((g) => words(g.id) < 600).map((g) => g.id)).toEqual([]);
  });

  it.each(HUMAN_WELLBEING_MAP.map((a) => a.id))('%s opens with a real summary and ends with choosing support', (area) => {
    const guide = LIBRARY_GUIDES.find((g) => g.id === `wellbeing-${area}`)!;
    expect(guide.summary).not.toContain(' · ');
    expect(guide.sections.some((s) => s.heading === 'What the research says')).toBe(true);
    expect(guide.sections[guide.sections.length - 1].heading).toBe('Choosing the right support');
  });
});
