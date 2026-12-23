import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { AssessmentResults } from '../AssessmentResults';
import type { ClinicalAssessment } from '@/hooks/useClinicalAssessments';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ profile: { country: 'United Kingdom' } }) }));

const result = (type: string, responses: number[]) => ({
  id: 'a', user_id: 'u', assessment_type: type, responses,
  total_score: responses.reduce((a, b) => a + b, 0), severity: 'minimal', created_at: '2026-12-22T10:00:00Z',
}) as unknown as ClinicalAssessment;

describe('check-up results after a self-harm answer', () => {
  it.each([
    ['phq9', [0, 0, 0, 0, 0, 0, 0, 0, 1]],
    ['core10', [0, 0, 0, 0, 0, 0, 0, 1, 0, 0]],
  ])('shows crisis help even when the %s total is very low', async (type, responses) => {
    const { container } = render(<AssessmentResults assessment={result(type, responses)} onRetake={() => {}} />);
    expect(screen.getByRole('heading', { name: /thoughts of hurting yourself/i })).toBeInTheDocument();
    expect(document.querySelector('a[href="tel:999"]')).not.toBeNull();
    expect(document.querySelector('a[href="tel:116123"]')).not.toBeNull();
    expect(container.textContent).not.toMatch(/continue with your current/i);
    expect(container.textContent).not.toMatch(/results\.[a-z]/i);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('does not show it when the answer was "not at all"', () => {
    render(<AssessmentResults assessment={result('phq9', [3, 3, 3, 3, 3, 3, 3, 3, 0])} />);
    expect(screen.queryByRole('heading', { name: /thoughts of hurting yourself/i })).toBeNull();
  });
});
