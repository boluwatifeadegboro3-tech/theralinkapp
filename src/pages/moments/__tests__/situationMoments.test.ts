import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { orderSituations } from '@/components/dashboard/premium/RightNowDeck';

const read = (file: string) => readFileSync(resolve(__dirname, '..', file), 'utf8');
const block = (source: string, momentId: string) => {
  const start = source.indexOf(`momentId="${momentId}"`);
  return source.slice(start, source.indexOf(']}', start));
};

describe('Moments for real-life situations give practical steps', () => {
  it('never uses a breathing step for a breakup, an argument, an exam, jealousy or guilt', () => {
    const relief = read('reliefMoments.tsx');
    for (const id of ['heartbreak', 'jealous', 'exam-nerves', 'after-argument', 'message-my-ex', 'thinking-about-them']) {
      const steps = block(relief, id);
      expect(steps.length, id).toBeGreaterThan(100);
      expect(steps, id).not.toMatch(/kind: 'breath'|breath/i);
    }
    expect(block(read('extraMoments.tsx'), 'guilty')).not.toMatch(/kind: 'breath'|breath/i);
  });

  it('opens each of those Moments by asking about the situation', () => {
    const relief = read('reliefMoments.tsx');
    expect(block(relief, 'after-argument')).toMatch(/Where do things stand\?/);
    expect(block(relief, 'heartbreak')).toMatch(/What is hardest right now\?/);
    expect(block(relief, 'exam-nerves')).toMatch(/What are you most afraid of\?/);
  });
});

describe('Home lists situations in the order that fits the person', () => {
  it('puts breakup situations first for someone who chose a breakup or divorce', () => {
    const first = orderSituations(['breakup_or_divorce'], 14).slice(0, 3).map((s) => s.id);
    expect(first).toEqual(['heartbreak', 'message-my-ex', 'thinking-about-them']);
  });
  it('puts sleep first late at night', () => {
    expect(orderSituations([], 23)[0].id).toBe('cant-sleep');
    expect(orderSituations([], 14)[0].id).toBe('after-argument');
  });
});

describe('Feeling Moments give practical steps, not breathing drills', () => {
  const files = ['Anger.tsx', 'Grief.tsx', 'Anxious.tsx', 'CantSleep.tsx', 'Spiralling.tsx', 'Overthinking.tsx', 'Panicky.tsx', 'RacingHeart.tsx', 'SensoryOverload.tsx'];
  it('has no breathing step or breathing animation', () => {
    for (const f of files) {
      const src = read(f);
      // Panicky may offer slow breathing only to someone who picks "can't get
      // enough air" (onlyFor), where the body itself is the problem; never by default.
      const breathLines = src.split('\n').filter((l) => /kind: 'breath'/.test(l));
      if (f === 'Panicky.tsx') breathLines.forEach((l) => expect(l, f).toMatch(/onlyFor: \[1\]/));
      else expect(breathLines, f).toEqual([]);
      expect(src, f).not.toMatch(/BreathingVisual/);
    }
    expect(read('Overwhelmed.tsx')).not.toMatch(/BreathingVisual|'settle'/);
  });
  it('opens each one with a question about the situation', () => {
    const firstLabel = (src: string) => /steps=\{\[\s*\{[^}]*label: '([^']+)'/.exec(src)?.[1] ?? '';
    for (const f of files) expect(firstLabel(read(f)), f).toMatch(/\?$/);
  });
});
