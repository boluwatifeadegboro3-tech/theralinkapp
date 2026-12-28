import { describe, expect, it } from 'vitest';
import { kinderExampleOrder, saysDontKnow } from '@/lib/stuckAnswer';

describe('stuck answers', () => {
  it('recognises "I don\'t know" as the whole answer only', () => {
    expect(saysDontKnow("I don't know")).toBe(true);
    expect(saysDontKnow('Not sure yet.')).toBe(true);
    expect(saysDontKnow("I don't know why she left, but I will call her")).toBe(false);
  });

  it('puts the kinder example that fits the harsh words first', () => {
    expect(kinderExampleOrder('I am such a failure')[0]).toBe(1);
    expect(kinderExampleOrder('Nobody likes me')[0]).toBe(2);
    expect(kinderExampleOrder('Something else entirely')).toEqual([0, 1, 2]);
  });
});
