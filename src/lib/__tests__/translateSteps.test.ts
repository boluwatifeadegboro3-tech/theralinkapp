import { describe, expect, it } from 'vitest';
import { textsToTranslate, withTranslation, type StepRow } from '../../../supabase/functions/generate-focus-plan/translate-steps';
import { safetySteps, unreviewedStep } from '../../../supabase/functions/generate-focus-plan/fixed-steps';

const row = (over: Partial<StepRow>): StepRow => ({ id: 'a', slot: 'right_now', title: 'Walk', body: 'Ten minutes.', category: 'body', concern: 'burnt out', reason: 'You said work is heavy.', plan_title: 'A heavy week', plan_summary: null, ...over });
const fixed = unreviewedStep('hurt_myself_when_too_much', 'en');

describe("translating today's steps", () => {
  it('never sends the reviewed safety words to AI, and says them in the new language', () => {
    const rows = [row({}), row({ id: 'b', slot: 'extra_1', ...fixed, reason: null }), row({ id: 'c', slot: 'tonight', category: 'safety', concern: null, title: 'x', body: 'y', reason: null })];
    expect(textsToTranslate(rows, 'es').steps.map((s) => s.id)).toEqual(['a']);
    const done = withTranslation(rows, 'es', { steps: [{ id: 'a', title: 'Camina', body: 'Diez minutos.', reason: 'Dijiste que el trabajo pesa.' }], plan_title: 'Una semana pesada', plan_summary: null })!;
    expect(done[0]).toEqual({ id: 'a', title: 'Camina', body: 'Diez minutos.', reason: 'Dijiste que el trabajo pesa.', plan_title: 'Una semana pesada', plan_summary: null });
    expect(done[1].title).toBe(unreviewedStep('hurt_myself_when_too_much', 'es').title);
    expect(done[2].title).toBe(safetySteps('es')[3].title);
  });

  it('keeps nothing when any text is missing', () => {
    expect(withTranslation([row({})], 'es', { steps: [], plan_title: 'x' })).toBeNull();
    expect(withTranslation([row({})], 'es', { steps: [{ id: 'a', title: 'Camina', body: ' ', reason: 'z' }], plan_title: 'x' })).toBeNull();
    expect(withTranslation([row({})], 'es', null)).toBeNull();
  });
});
