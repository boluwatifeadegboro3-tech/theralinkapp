import { describe, expect, it } from 'vitest';
import { canAdvanceAfterNarration, getMomentFollowUps, momentPracticeDuration } from '../momentPractice';

describe('Moment practice rules', () => {
  it('narration never substitutes for practice, writing or a decision', () => {
    expect(canAdvanceAfterNarration('breath')).toBe(false);
    expect(canAdvanceAfterNarration('write')).toBe(false);
    expect(canAdvanceAfterNarration('choice')).toBe(false);
    expect(canAdvanceAfterNarration(undefined, 20)).toBe(false);
    expect(canAdvanceAfterNarration()).toBe(true);
  });
  it('five 4-in/6-out breaths take fifty seconds, not the narration duration', () => {
    expect(momentPracticeDuration('breath')).toBe(50);
    expect(momentPracticeDuration('breath', 30)).toBe(30);
    expect(momentPracticeDuration('write')).toBe(0);
  });
  it('a boundary Moment offers boundary support, not a generic panic reset', () => {
    expect(getMomentFollowUps('saying-no')?.[0].key).toBe('buyTime');
    expect(getMomentFollowUps('rest-guilt')?.[0].key).toBe('restWithoutProof');
    expect(getMomentFollowUps('guilty')?.[0].key).toBe('checkResponsibility');
    expect(getMomentFollowUps('saying-no')?.[1].to).toBe('/thera?from=moment_saying-no');
  });
  it('feeling worse stops the exercise and offers human support', () => {
    expect(getMomentFollowUps('saying-no', 'worse')?.[0].to).toBe('/get-help');
  });
});