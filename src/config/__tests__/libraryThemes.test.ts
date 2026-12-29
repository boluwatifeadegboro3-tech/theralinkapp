import { describe, expect, it } from 'vitest';
import { HUMAN_WELLBEING_MAP } from '../humanWellbeingMap';
import { LIBRARY_GUIDES } from '../libraryGuides';
import { AREA_SHORT, LIBRARY_THEMES, START_HERE_GUIDES, areaPhoto } from '../libraryThemes';

describe('Library themes', () => {
  it('places every wellbeing area under exactly one heading, with a short name and a photo', () => {
    const placed = LIBRARY_THEMES.flatMap((t) => t.areas);
    expect(new Set(placed).size).toBe(placed.length);
    for (const area of HUMAN_WELLBEING_MAP) {
      expect(placed).toContain(area.id);
      expect(AREA_SHORT[area.id]).toBeTruthy();
      expect(areaPhoto(area.id)).toBeTruthy();
    }
    // Side by side as photos, so no two may share a picture.
    expect(new Set(placed.map(areaPhoto)).size).toBe(placed.length);
  });
  it('only features reads that exist', () => {
    for (const id of START_HERE_GUIDES) expect(LIBRARY_GUIDES.some((g) => g.id === id)).toBe(true);
  });
});
