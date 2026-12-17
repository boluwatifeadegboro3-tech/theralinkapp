import { describe, it, expect } from 'vitest';
import { suggestPractices, suggestionAssignment } from '@/lib/practiceSuggestions';
import type { SearchItem } from '@/lib/smartSearch';

const catalog: SearchItem[] = [
  { key: 'm:sleep', kind: 'moment', title: "I can't sleep", about: 'Sleep', to: '/moments/sleep' },
  { key: 'm:argument', kind: 'moment', title: 'After an argument', about: 'People', to: '/moments/argument' },
  { key: 'e:thought-record', kind: 'exercise', title: 'Thought record', about: 'Check an anxious thought against the facts', to: '/tools?tool=thought-record' },
  { key: 'r:anxiety', kind: 'read', title: 'Understanding anxiety', about: 'A read', to: '/library/anxiety' },
];

describe('practice suggestions after a session note', () => {
  it('matches what the note says and shows the words it matched', () => {
    const s = suggestPractices('Lying awake before team meetings. Anxious thought: I will look stupid.', catalog);
    const keys = s.map((x) => x.item.key);
    expect(keys).toContain('m:sleep');
    expect(keys).toContain('e:thought-record');
    expect(keys).not.toContain('r:anxiety');
    expect(s.find((x) => x.item.key === 'm:sleep')?.matched).toBe('Lying awake before team meetings.');
  });

  it('suggests nothing for an empty note', () => {
    expect(suggestPractices('   ', catalog)).toEqual([]);
  });

  it('sends Moments and exercises in the shapes the client app opens', () => {
    const [moment] = suggestPractices('could not sleep', catalog);
    expect(suggestionAssignment(moment, 'c1', 'Try it', '2026-12-24')).toMatchObject({ type: 'moment', target: 'sleep', clientIds: ['c1'] });
    const ex = { item: catalog[2], matched: '' };
    expect(suggestionAssignment(ex, 'c1', 'Try it', '2026-12-24')).toMatchObject({ type: 'skill', suggestionType: 'skill', target: '/tools?tool=thought-record' });
  });
});
