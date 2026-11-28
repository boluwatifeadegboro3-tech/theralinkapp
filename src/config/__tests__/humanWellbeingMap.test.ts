import { describe, expect, it } from 'vitest';
import { HUMAN_WELLBEING_MAP, WELLBEING_MAP_GUIDES } from '../humanWellbeingMap';

describe('human wellbeing coverage', () => {
  it('contains all 36 life areas, each with more than three substantive themes', () => {
    expect(HUMAN_WELLBEING_MAP).toHaveLength(36);
    for (const area of HUMAN_WELLBEING_MAP) {
      expect(area.topics.length).toBeGreaterThan(3);
      expect(new Set(area.topics.map(topic => topic.title)).size).toBe(area.topics.length);
    }
  });
  it('every area opens a real reader with its own four topics, not an empty category', () => {
    for (const area of HUMAN_WELLBEING_MAP) {
      const guide = WELLBEING_MAP_GUIDES.find(item => item.id === `wellbeing-${area.id}`);
      expect(guide?.sections.slice(0, 4).map(section => section.heading)).toEqual(area.topics.map(topic => topic.title));
    }
  });
  it('the serious-mental-health area leads to human support rather than AI crisis management', () => {
    expect(WELLBEING_MAP_GUIDES.find(item => item.id === 'wellbeing-professional-help')?.tryIt?.to).toBe('/get-help');
  });
});