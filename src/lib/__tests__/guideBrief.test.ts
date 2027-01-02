import { describe, expect, it } from 'vitest';
import { parseGuideBrief } from '@/lib/sessionBrief';

const SAMPLE = `1. Since last session
Work took over the first week. Jordan's sister didn't reply on Monday, and that was the hardest day.

2. Points to talk about
- Point: The falling-out with their sister
Why: They kept coming back to it in their writing. For the first time they linked it to caring for their mum.
Said: "You never asked how I was coping." | Unsent letter · Fri 18 Dec
Ask: "What would you need from your sister to feel things were fair?"
- Point: Late emails and early waking
Why: The waking came on nights they checked emails late.
Ask: "What goes through your mind when you wake?"

3. From last session
- [Partly] Try a worry window | It worked on the 15th, straight after dinner.
- [No word] Notice what happens before waking | Not mentioned since.

4. What helped this week
- Football with friends | "Felt like me again." | Check-in · Sat 19 Dec

5. What's changed
- [New] They linked the falling-out to caring for their mum.
- [Easier] Less on edge at work.`;

describe('parseGuideBrief', () => {
  it('reads the short version on top, and opens a brief saved without one', () => {
    expect(parseGuideBrief(`1. In short\nA hard week, then steadier.\n${SAMPLE}`)!.short).toBe('A hard week, then steadier.');
    expect(parseGuideBrief(SAMPLE)!.short).toBe('');
  });

  it('reads each part of the hand-over', () => {
    const b = parseGuideBrief(SAMPLE)!;
    expect(b.since).toMatch(/^Work took over/);
    expect(b.points).toHaveLength(2);
    expect(b.points[0]).toMatchObject({ title: 'The falling-out with their sister', ask: ['What would you need from your sister to feel things were fair?'] });
    expect(b.points[0].said[0]).toEqual({ text: 'You never asked how I was coping.', source: 'Unsent letter · Fri 18 Dec' });
    expect(b.points[1].said).toEqual([]);
    expect(b.fromLast[0]).toEqual({ status: 'Partly', agreed: 'Try a worry window', since: 'It worked on the 15th, straight after dinner.' });
    expect(b.helped[0]).toEqual({ what: 'Football with friends', said: '"Felt like me again."', source: 'Check-in · Sat 19 Dec' });
    expect(b.changed.map((c) => c.tag)).toEqual(['New', 'Easier']);
  });

  it('leaves out the "nothing" lines and reads older briefs as not this shape', () => {
    const b = parseGuideBrief(`1. Since last session\nNothing shared since you last met.\n\n2. Points to talk about\n- Point: Nothing shared since you last met\nWhy: You could ask how the time has been.\n\n3. From last session\n- Nothing was recorded as agreed last time.\n\n4. What helped this week\n- They didn't say what helped this time.\n\n5. What's changed\n- Nothing has clearly changed since last time.`)!;
    expect(b).toMatchObject({ since: '', points: [], fromLast: [], helped: [], changed: [] });
    expect(parseGuideBrief('1. Safety\n- No open safety flags or alerts.\n\n2. Their week\nQuiet.')).toBeNull();
  });

  it('reads what the client wants to talk about and where to focus, and older briefs without them', () => {
    const b = parseGuideBrief(`1. Since last session\nA hard week.\n\n2. Points to talk about\n- Point: Work\nWhy: It came up twice.\n\n3. What they want to talk about\n- "Calling my sister" | They added it on Thursday. | Added to your topics\n\n4. Where to focus\n- Guilt after saying no | It followed the step that went well. | Send: pleasing-small-no\n- Sleep | Two late nights.`)!;
    expect(b.theirs).toEqual([{ title: 'Calling my sister', about: 'They added it on Thursday.', source: 'Added to your topics' }]);
    expect(b.focus).toEqual([
      { title: 'Guilt after saying no', why: 'It followed the step that went well.', send: 'pleasing-small-no' },
      { title: 'Sleep', why: 'Two late nights.', send: null },
    ]);
    expect(parseGuideBrief(SAMPLE)).toMatchObject({ theirs: [], focus: [] });
    expect(parseGuideBrief(`1. Since last session\nA hard week.\n\n2. Points to talk about\n- Point: Work\nWhy: Twice.\n\n4. What they want to talk about\n- They haven't added anything to talk about.\n\n5. Where to focus\n- Nothing more to suggest this time.`)).toMatchObject({ theirs: [], focus: [] });
  });
});
