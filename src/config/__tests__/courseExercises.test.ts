import { describe, it, expect } from 'vitest';
import { LIBRARY_THEMES } from '@/config/libraryThemes';
import { WELLBEING_AREAS, LIBRARY_LIST } from '@/config/libraryLists';
import { readExtras } from '@/config/readExercises';

// A course page links to its topic's exercises, so no topic may have none.
describe('Every topic has exercises for its courses', () => {
  it.each(LIBRARY_THEMES.flatMap((th) => th.areas))('%s', (id) => {
    const area = WELLBEING_AREAS.find((a) => a.id === id)!;
    const guides = LIBRARY_LIST.filter((g) => g.category === area.category).filter((g) => !g.id.startsWith('wellbeing-'));
    const found = (guides.length ? guides : [{ id }]).flatMap((g) => readExtras(g.id, area.category).exercises);
    expect(found.length).toBeGreaterThan(0);
  });
});
