import { beforeEach, describe, expect, it } from 'vitest';
import { clearRememberedMoments, lastWrittenStep, markMomentNextStepAnswered, readMomentNextStep, saveMomentNextStep } from '@/lib/rememberedMoment';
import { parseMomentChip } from '@/lib/momentChip';

const step = { route: '/moments/overthinking', title: "I'm overthinking", label: 'Your next move', text: 'Text Sam back' };

describe('Thera remembering Moments', () => {
  beforeEach(() => localStorage.clear());

  it('takes the last written step in the order shown', () => {
    const steps = [
      { kind: 'write', field: 'a', label: 'First' },
      { kind: 'choice', field: 'c', label: 'Pick' },
      { kind: 'write', field: 'b', label: 'Your next move' },
      { kind: 'write', field: 'z', label: 'Empty' },
    ];
    expect(lastWrittenStep(steps, { a: 'one', c: 'x', b: ' Text Sam ', z: '  ' })).toEqual({ label: 'Your next move', text: 'Text Sam' });
    expect(lastWrittenStep(steps, {})).toBeNull();
  });

  it('keeps it for a week, asks once and is per account', () => {
    const now = Date.now();
    saveMomentNextStep('u1', step, now);
    expect(readMomentNextStep('u1', now + 86_400_000)?.text).toBe('Text Sam back');
    expect(readMomentNextStep('u2', now)).toBeNull();
    expect(readMomentNextStep('u1', now + 8 * 86_400_000)).toBeNull();
    markMomentNextStepAnswered('u1', now);
    expect(readMomentNextStep('u1', now)).toBeNull();
    clearRememberedMoments('u1');
    expect(localStorage.length).toBe(0);
  });

  it('only links to real Moments', () => {
    expect(parseMomentChip("I'm overthinking::moment:overthinking")).toEqual({ label: "I'm overthinking", route: '/moments/overthinking' });
    expect(parseMomentChip('Open it::moment:not-a-moment')).toEqual({ label: 'Open it', route: null });
    expect(parseMomentChip('Keep talking')).toEqual({ label: 'Keep talking', route: null });
  });
});
