import { describe, expect, it } from 'vitest';
import { buildWellbeingStory } from '@/components/growth/WellbeingStory';

const base = { summary: 'Two entries saved.', checkInCount: 2, patterns: [], goingWell: [], changes: [], helps: [], journey: [] };

describe('buildWellbeingStory', () => {
  it('does not invent patterns when there is no repeated evidence', () => {
    expect(buildWellbeingStory(base)).toEqual([]);
  });

  it('requires two occurrences before naming something noticed', () => {
    const pattern = { label: 'Work pressure', count: 1, confidence: 'early observation' as const, when: null, signal: 'early' as const, why: 'Mentioned once.', occurredOn: [], relatedTo: [], specific: true };
    expect(buildWellbeingStory({ ...base, patterns: [pattern] })).toEqual([]);
    const parts = buildWellbeingStory({ ...base, patterns: [{ ...pattern, count: 2 }] });
    expect(parts[0].text).toContain('2 times');
  });

  it('reports activity count without calling it improvement', () => {
    const journey = [{ id: '1', date: '2026-11-20', kind: 'action' as const, label: 'Grounding', detail: '', href: null }];
    const parts = buildWellbeingStory({ ...base, journey });
    expect(parts[0].text).toContain('completed in this period: 1.');
    expect(parts[0].text).toContain('not a judgement about progress');
  });
});
