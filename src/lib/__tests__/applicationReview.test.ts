import { describe, it, expect } from 'vitest';
import { reviewApplication, missingRequired } from '../applicationReview';

const complete = {
  full_name: 'A B', professional_title: 'Counsellor', license_type: 'BACP', license_number: '123',
  licensing_body: 'BACP', country: 'GB', license_expiry: '2030-01-01', government_id_url: 'id.png',
  attachment_urls: ['doc.pdf'], degree: 'MSc', institution: 'Uni', phone: '0700',
  credential: { insurance_provider: 'Towergate' },
};

describe('reviewApplication', () => {
  it('a complete application has no missing required items', () => {
    expect(missingRequired(reviewApplication(complete, new Date('2026-10-20')))).toHaveLength(0);
  });
  it('an expired licence blocks approval', () => {
    const m = missingRequired(reviewApplication({ ...complete, license_expiry: '2026-01-01' }, new Date('2026-10-20')));
    expect(m.map((c) => c.id)).toEqual(['license_expiry']);
  });
  it('missing insurance and government ID block approval', () => {
    const m = missingRequired(reviewApplication({ ...complete, government_id_url: null, credential: null }, new Date('2026-10-20')));
    expect(m.map((c) => c.id).sort()).toEqual(['government_id', 'insurance']);
  });
});
