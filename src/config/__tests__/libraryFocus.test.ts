import { describe, expect, it } from 'vitest';
import { FOCUS_TOPICS } from '../focusTopics';
import { TOOLKIT_TO_LIBRARY, libraryAreasForFocus } from '../libraryFocus';
import { LIBRARY_THEMES } from '../libraryThemes';

const areas = LIBRARY_THEMES.flatMap((t) => t.areas);

describe('Library topics for a focus area', () => {
  it('gives every focus area at least one real Library topic', () => {
    for (const id of Object.keys(FOCUS_TOPICS)) {
      const found = libraryAreasForFocus([id]);
      expect(found.length, id).toBeGreaterThan(0);
      for (const area of found) expect(areas, id).toContain(area);
      for (const topic of FOCUS_TOPICS[id].exercises) expect(TOOLKIT_TO_LIBRARY[topic], topic).toBeTruthy();
    }
  });
  it('gives the closest topic of each, four at most, and two for a single area', () => {
    expect(libraryAreasForFocus(['sleep_stopped_working', 'feel_overwhelmed'])).toEqual(['sleep-rest', 'stress-overwhelm']);
    expect(libraryAreasForFocus(['burnt_out'])).toEqual(['burnout-recovery', 'work-purpose']);
    expect(libraryAreasForFocus(Object.keys(FOCUS_TOPICS))).toHaveLength(4);
    expect(libraryAreasForFocus([])).toEqual([]);
  });
  it('leads to human help for serious answers', () => {
    expect(libraryAreasForFocus(['hurt_myself_when_too_much'])).toEqual(['professional-help']);
    expect(libraryAreasForFocus(['thoughts_that_scare_me'])).toEqual(['professional-help']);
  });
});
