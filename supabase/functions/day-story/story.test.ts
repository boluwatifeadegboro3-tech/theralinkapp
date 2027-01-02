import { describe, expect, it } from 'vitest';
import { dayLines, earlierEntries, readStory } from './story';

const entry = { created_at: '2026-11-27T18:20:00Z', entry_type: 'check_in', feeling_tags: ['proud', 'sys:x'], mood_int: 8, additional_notes: { turns: [{ question: 'Did you tell her?', answer: 'I told her, and she said fine.' }] } };
const earlier = earlierEntries([{ created_at: '2026-11-12T18:00:00Z', entry_type: 'journal', reflection_text: 'I keep putting it off. I know what I want to say to her.' }]);

describe('a day told back', () => {
  it('gives the model the day in order, in their words, and never a rating', () => {
    const lines = dayLines([entry], [{ action_title: 'A short walk', found_helpful: true, completed_at: '2026-11-27T08:00:00Z' }], 'UTC');
    expect(lines).toEqual(['08:00 Did "A short walk". They said it helped.', '18:20 Check-in, felt proud: asked "Did you tell her?", they said "I told her, and she said fine."']);
  });
  it('keeps an earlier time only when the words are really there', () => {
    const answer = (quote: string) => JSON.stringify({ story: 'You told her, and she said fine. It was easier than you thought.', before: { n: 1, quote, line: 'You had been putting it off.' } });
    expect(readStory(answer('I keep putting it off.'), earlier)?.before).toMatchObject({ at: '2026-11-12T18:00:00Z', quote: 'I keep putting it off.' });
    expect(readStory(answer('I was scared of her.'), earlier)?.before).toBeNull();
    expect(readStory(`Here it is:\n${answer('I keep putting it off.')}`, [])?.before).toBeNull();
    expect(readStory('no', earlier)).toBeNull();
  });
});
