import { describe, it, expect } from 'vitest';
import { reviewApplication, missingRequired } from '../applicationReview';

describe('applicationReview', () => {
  it('blocks approval when education and training are missing', () => {
    const ids = missingRequired(reviewApplication({})).map((c) => c.id);
    expect(ids).toContain('education');
    expect(ids).toContain('training');
  });

  it('passes education once written', () => {
    const checks = reviewApplication({ education: 'MSc Counselling, Leeds, 2018', additional_certifications: 'EMDR level 2' });
    expect(missingRequired(checks).map((c) => c.id)).not.toContain('education');
    expect(missingRequired(checks).map((c) => c.id)).not.toContain('training');
  });

  it('covers all seven pages of the application', () => {
    const ms = new Set(reviewApplication({}).map((c) => c.milestone));
    for (let i = 1; i <= 7; i++) expect(ms.has(i)).toBe(true);
  });
});
