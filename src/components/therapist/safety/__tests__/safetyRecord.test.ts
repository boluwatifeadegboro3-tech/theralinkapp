import { describe, expect, it } from 'vitest';
import { inEnglish } from '@/i18n/plain';
import { recordSections, type SafetyRecord } from '@/lib/therapistSafety';
import { planChanges, toPlanValues } from '@/components/coping/safetyPlan';
import { safetyRecordHtml } from '../printSafetyRecord';

const record: SafetyRecord = {
  id: 'r', therapist_client_id: null, client_label: '<b>Amara</b>', kind: 'safeguarding', review_on: null,
  created_at: '2026-12-26T15:00:00Z', saved_at: '2026-12-26T15:40:00Z',
  content: { who: 'client', danger: 'no', seen: '<img src=x onerror=alert(1)> ọmọ', steps: ['supervisor'] },
};

describe('safety records', () => {
  it('prints every word as written, in any language, and never as code', () => {
    const html = safetyRecordHtml({ record, additions: [{ id: 'a', body: 'A & B', created_at: '2026-12-27T10:00:00Z' }], title: 'Safeguarding', name: record.client_label, say: inEnglish });
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt; ọmọ');
    expect(html).toContain('A &amp; B');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<b>');
  });
  it('names the client and the steps that were done', () => {
    const s = recordSections(record, 'Amara', inEnglish);
    expect(s.find((x) => x.key === 'who')?.body).toBe('Amara');
    expect(s.find((x) => x.key === 'steps')?.body).toBe('Tell your supervisor');
  });
  it('sends only the parts of a plan that changed', () => {
    const before = toPlanValues({ warning_signs: 'Not sleeping', people_to_contact: 'Rose' });
    expect(planChanges(before, { ...before, warning_signs: ' ', safer_space: 'Rose keeps the tablets' })).toEqual({ warning_signs: null, safer_space: 'Rose keeps the tablets' });
    expect(planChanges(before, { ...before })).toEqual({});
  });
});
