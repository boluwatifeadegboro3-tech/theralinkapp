import { describe, expect, it } from 'vitest';
import { fallbackPlan, normalizePlan } from '@/lib/customMoment';

const t = (_k: string, f: string) => f;

describe('Make your own Moment plans', () => {
  it('keeps well-formed steps and drops broken ones', () => {
    const plan = normalizePlan({
      title: 'Landlord notice',
      steps: [
        { kind: 'choice', label: 'What worries you most?', body: 'Pick any.', options: ['Money', 'Finding a place', 'The deadline'] },
        { kind: 'choice', label: 'Broken', body: 'Only one option', options: ['One'] },
        { kind: 'write', label: 'Your first call', body: 'Who can you ask today?', placeholder: 'I will call…' },
        { kind: 'do', label: 'Check your contract', body: 'Find the notice period.', seconds: 60 },
        { kind: 'nonsense', label: '', body: 'no label' },
      ],
    }, 'My landlord wants me out', 1);
    expect(plan?.title).toBe('Landlord notice');
    expect(plan?.steps.map((s) => s.kind)).toEqual(['choice', 'write', 'do']);
    expect(plan?.steps[2].seconds).toBe(60);
  });

  it('refuses plans with too few usable steps', () => {
    expect(normalizePlan({ steps: [{ kind: 'do', label: 'One', body: 'Only one' }] }, 'x')).toBeNull();
    expect(normalizePlan(null, 'x')).toBeNull();
  });

  it('falls back to practical steps with no breathing', () => {
    const plan = fallbackPlan('Something hard', t);
    expect(plan.steps.length).toBeGreaterThanOrEqual(3);
    expect(plan.steps[0].kind).toBe('choice');
    expect(JSON.stringify(plan)).not.toMatch(/breath/i);
  });
});
