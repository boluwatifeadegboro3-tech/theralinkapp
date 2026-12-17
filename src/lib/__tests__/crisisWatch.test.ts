import { describe, it, expect, beforeEach, vi } from 'vitest';
import { noticeWriting, resetCrisisWatch, CRISIS_WORDS_EVENT } from '@/lib/crisisWatch';

describe('noticeWriting', () => {
  beforeEach(() => resetCrisisWatch());

  it('opens help once for crisis words anywhere in a saved payload', () => {
    const spy = vi.fn();
    window.addEventListener(CRISIS_WORDS_EVENT, spy);
    expect(noticeWriting({ answers: [{ text: 'I want to kill myself' }] })).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
    noticeWriting('i want to kill myself');
    expect(spy).toHaveBeenCalledTimes(1);
    window.removeEventListener(CRISIS_WORDS_EVENT, spy);
  });

  it('stays quiet for ordinary writing', () => {
    const spy = vi.fn();
    window.addEventListener(CRISIS_WORDS_EVENT, spy);
    expect(noticeWriting({ text: 'Work was a lot today but I got through it' })).toBe(false);
    expect(noticeWriting(null)).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    window.removeEventListener(CRISIS_WORDS_EVENT, spy);
  });
});
