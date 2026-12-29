import { describe, it, expect } from 'vitest';
import { checkInCoverage } from '../../../supabase/functions/_shared/checkin-coverage';
import { focusCheckInText, matchFocusConcern, focusWrittenConcerns } from '../../../supabase/functions/_shared/focus-context';

describe('complete attentive check-in', () => {
  it('cannot finish while a selected concern is unaddressed', () => {
    expect(checkInCoverage(['work', 'sleep', 'family'], ['work', 'sleep'], [], false)).toMatchObject({ canFinish: false, missingAreas: ['family'] });
  });
  it('cannot finish while a newly raised concern is unresolved', () => {
    expect(checkInCoverage(['sleep'], ['sleep'], [{ id: 'rent', label: 'rent', evidence: 'rent is due', covered: false }], false).canFinish).toBe(false);
  });
  it('finishes when every selected area and new concern has been addressed', () => {
    expect(checkInCoverage(['sleep'], ['sleep'], [{ id: 'rent', label: 'rent', evidence: 'rent is due', covered: true }], false).canFinish).toBe(true);
  });
  it('respects a person explicitly stopping without pretending coverage is complete', () => {
    expect(checkInCoverage(['work', 'sleep'], [], [], true)).toMatchObject({ canFinish: true, missingAreas: ['work', 'sleep'] });
  });
  it('does not treat fabricated area names as coverage', () => {
    expect(checkInCoverage(['money'], ['stress'], [], false).canFinish).toBe(false);
  });
});
describe('focus from original written and spoken answers', () => {
  it('keeps late spoken answers and long context without using assistant questions', () => {
    const context = 'My manager changed my shifts. '.repeat(30);
    const text = focusCheckInText({ opening_answer: 'Worried about work', additional_notes: { turns: [{ question: 'Are you depressed?', answer: context }, { question: 'What else?', answer: 'I also cannot pay the rent this week' }] } });
    expect(text).toContain(context);
    expect(text).toContain('cannot pay the rent');
    expect(text).not.toContain('Are you depressed');
  });
  it('does not substitute an AI summary for the original answers', () => {
    expect(focusCheckInText({ reflection_text: 'You are anxious', free_text: 'My boiler has broken' })).toBe('My boiler has broken');
  });
  it('rejects an unrelated step instead of assigning it to the least-covered concern', () => {
    expect(matchFocusConcern('general wellbeing', ['money', 'relationship'])).toBeNull();
  });
  it('rejects ambiguous umbrella labels and retains exact distinct concerns', () => {
    expect(matchFocusConcern('work', ['work stress', 'work colleague'])).toBeNull();
    expect(matchFocusConcern('Work colleague', ['work stress', 'work colleague'])).toBe('work colleague');
  });
});

describe('newly written focus concerns', () => {
  it('includes an explicitly written problem alongside chosen areas', () => {
    const row = { free_text: 'My rent is due on Friday', additional_notes: { concerns: [{ label: 'rent deadline', evidence: 'rent is due on Friday' }] } };
    expect(focusWrittenConcerns(row, ['work'])).toEqual([{ label: 'rent deadline', context: 'rent is due on Friday' }]);
  });
  it('rejects invented problems and does not duplicate selected ones', () => {
    const row = { free_text: 'I am tired', additional_notes: { concerns: [{ label: 'diagnosis', evidence: 'I have depression' }, { label: 'sleep', evidence: 'I am tired' }] } };
    expect(focusWrittenConcerns(row, ['sleep'])).toEqual([]);
  });
});
