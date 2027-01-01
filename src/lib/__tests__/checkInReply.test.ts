import { describe, expect, it, vi } from 'vitest';
import { readCheckInReply } from '@/lib/checkInReply';
import { earlyQuestion } from '../../../supabase/functions/_shared/early-question';

const reply = (...chunks: string[]) => new Response(new ReadableStream({
  start(c) { chunks.forEach((x) => c.enqueue(new TextEncoder().encode(x))); c.close(); },
}));

describe('the check-in question comes first', () => {
  it('is read as soon as it and its answers are written', () => {
    const whole = '{"done":false,"question":"You said \\"no\\" on Tuesday. How was it?","suggestions":["Hard","A relief"],"summary":null';
    expect(earlyQuestion(whole.slice(0, 40))).toBeNull();
    expect(earlyQuestion(whole.slice(0, whole.indexOf('A relief')))).toBeNull();
    expect(earlyQuestion(whole)).toEqual({ question: 'You said "no" on Tuesday. How was it?', suggestions: ['Hard', 'A relief'] });
    expect(earlyQuestion('{"done":true,"question":null,"suggestions":[]')).toBeNull();
  });
  it('shows the question before the rest arrives, even when the lines are split', async () => {
    const onQuestion = vi.fn();
    const all = await readCheckInReply(reply('data: {"source":"early","question":"How did it go?","sugg', 'estions":["Fine"]}\n\ndata: {"source":"ai","done":false}', '\n\n'), onQuestion);
    expect(onQuestion).toHaveBeenCalledWith('How did it go?', ['Fine']);
    expect(all).toEqual({ source: 'ai', done: false });
  });
  it('still reads a server that answers all at once', async () => {
    const onQuestion = vi.fn();
    expect(await readCheckInReply({ source: 'ai', question: 'Hi?' }, onQuestion)).toEqual({ source: 'ai', question: 'Hi?' });
    expect(onQuestion).not.toHaveBeenCalled();
  });
});
