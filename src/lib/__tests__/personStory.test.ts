import { describe, expect, it } from 'vitest';
import { formatStory, gatherStory, type StoryParts } from '../../../supabase/functions/_shared/person-story';

const now = new Date('2027-01-10T18:00:00Z');
const empty: StoryParts = { goals: [], checkIns: [], chat: [], writing: [], steps: [], fromTherapist: [] };
const checkIn = (words: string, concerns: unknown[] = []) => ({ entry_type: 'check_in', created_at: '2027-01-09T10:00:00Z', free_text: words, additional_notes: { concerns } });

describe('what someone has told Theralink', () => {
  it('brings together every place they said something, in their own words', () => {
    const story = formatStory({
      goals: ['sleep_better'],
      checkIns: [checkIn('My sister stopped calling', [{ id: 'rent', label: 'rent', covered: false }]), { entry_type: 'journal', created_at: '2027-01-08T10:00:00Z', reflection_text: 'The interview is on Monday' }],
      chat: [{ content: 'I keep checking my phone for her', created_at: '2027-01-09T10:00:00Z' }],
      writing: [],
      steps: [{ action_title: 'Text Sam', found_helpful: false, completed_at: '2027-01-09T10:00:00Z' }, { action_title: 'Walk at lunch', found_helpful: true, completed_at: '2027-01-08T10:00:00Z' }],
      fromTherapist: [{ title: 'Worry time' }],
    }, 'UTC', now);
    for (const part of ['sleep better', 'My sister stopped calling', 'The interview is on Monday', 'checking my phone', 'not talked through yet: rent', 'Text Sam: it did not help', 'Walk at lunch: it helped', 'Worry time']) expect(story).toContain(part);
  });

  it('says nothing when there is nothing, and never repeats the same words twice', () => {
    expect(formatStory(empty, 'UTC', now)).toBe('');
    const story = formatStory({ ...empty, checkIns: [checkIn('Tired'), checkIn('Tired')] }, 'UTC', now);
    expect(story.match(/Tired/g)).toHaveLength(1);
  });

  it('leaves Thera chats out unless memory is allowed, and a part that cannot be read never stops the rest', async () => {
    const asked: string[] = [];
    const client = { from: (table: string) => {
      asked.push(table);
      const query: Record<string, unknown> = {};
      for (const m of ['select', 'eq', 'gte', 'in', 'is', 'not', 'order', 'limit', 'neq', 'or']) query[m] = () => query;
      query.then = (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) => (table === 'action_completions'
        ? Promise.reject(new Error('down')) : Promise.resolve({ data: table === 'check_ins' ? [checkIn('Work is too much')] : [] })).then(ok, bad);
      return query;
    } };
    expect(await gatherStory(client, 'u1', 'UTC', { memory: false })).toContain('Work is too much');
    expect(asked).not.toContain('chat_conversations');
    await gatherStory(client, 'u1', 'UTC', { memory: true });
    expect(asked).toContain('chat_conversations');
  });
});
