import { describe, expect, it } from 'vitest';
import { filterSavedItems, type SavedItem } from '../TherapistSavedView';

const items: SavedItem[] = [
  { id: 'q1', kind: 'quick', clientId: 'a', title: 'Quick note', preview: 'Slept badly', date: '2026-11-01T10:00:00Z' },
  { id: 's1', kind: 'session', clientId: 'b', title: 'Session note', preview: 'Worked on grounding', date: '2026-11-03T10:00:00Z' },
  { id: 'h1', kind: 'homework', clientId: 'a', title: 'Thought record', preview: '', date: '2026-11-02T10:00:00Z' },
];
const names = (id: string) => (id === 'a' ? 'Sam' : 'Riley');

describe('therapist Saved page', () => {
  it('shows every saved item, newest first', () => {
    expect(filterSavedItems(items, 'all', '', names).map((i) => i.id)).toEqual(['s1', 'h1', 'q1']);
  });
  it('filters by type', () => {
    expect(filterSavedItems(items, 'homework', '', names).map((i) => i.id)).toEqual(['h1']);
  });
  it('searches client names and text', () => {
    expect(filterSavedItems(items, 'all', 'sam', names).map((i) => i.id)).toEqual(['h1', 'q1']);
    expect(filterSavedItems(items, 'all', 'grounding', names).map((i) => i.id)).toEqual(['s1']);
  });
});
