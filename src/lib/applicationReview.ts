/**
 * Approval checklist for therapist applications, grouped by the nine
 * onboarding milestones. Required checks must all pass before an admin
 * can approve; advised checks are shown but never block approval.
 */
export interface ReviewCheck {
  milestone: number;
  id: string;
  label: string;
  required: boolean;
  passed: boolean;
}

export type ReviewInput = Record<string, unknown>;

const text = (v: unknown, min = 1) => typeof v === 'string' && v.trim().length >= min;
const list = (v: unknown) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).length > 0 : text(v);
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);

export function reviewApplication(a: ReviewInput, extras: ReviewInput = {}): ReviewCheck[] {
  const pick = (k: string) => a[k] ?? extras[k];
  const c = (milestone: number, id: string, label: string, required: boolean, passed: boolean): ReviewCheck => ({
    milestone, id, label, required, passed,
  });
  return [
    c(1, 'full_name', 'Full name', true, text(pick('full_name'))),
    c(1, 'professional_title', 'Professional title', true, text(pick('professional_title'))),
    c(2, 'license_type', 'Registering or licensing body', true, text(pick('license_type')) || text(extras.accreditation_body)),
    c(2, 'license_number', 'Registration or licence number', true, text(pick('license_number')) || text(extras.accreditation_number)),
    c(2, 'government_id', 'Government ID uploaded', true, text(pick('government_id_url'))),
    c(2, 'years_experience', 'Years of experience', true, num(pick('years_experience')) || num(extras.public_years_experience)),
    c(3, 'bio', 'Profile bio (at least 50 characters)', true, text(pick('bio'), 50) || text(extras.public_bio, 50)),
    c(3, 'specialties', 'At least one area they help with', true, list(pick('specialties')) || list(extras.public_focus_areas)),
    c(3, 'headshot', 'Profile photo', true, text(pick('headshot_url')) || text(extras.public_photo_url)),
    c(3, 'languages', 'Languages', true, list(pick('languages')) || list(extras.public_languages)),
    c(4, 'education', 'Education (degree, institution, year)', true, text(pick('education'), 10) || text(extras.education_details, 10)),
    c(4, 'training', 'Clinical training and certifications', true, text(pick('additional_certifications'), 3)),
    c(4, 'memberships', 'Professional memberships', false, list(pick('memberships')) || list(extras.professional_memberships)),
    c(5, 'website', 'Practice website or links', false, text(pick('website')) || !!pick('social_links')),
    c(6, 'session_length', 'Session length', false, num(pick('session_length_minutes'))),
    c(6, 'cancellation', 'Cancellation policy', false, text(pick('cancellation_policy'))),
    c(7, 'between_session', 'Between-session approach', true, text(extras.between_session_model)),
    c(7, 'review_cadence', 'How often they review client updates', true, text(extras.review_cadence)),
    c(7, 'first_session', 'What to expect in a first session', false, text(pick('first_session_expectations'))),
    c(8, 'inclusivity', 'Inclusivity or cultural expertise noted', false,
      pick('lgbtq_affirming') === true || pick('faith_based') === true || list(pick('cultural_expertise'))),
    c(9, 'submitted', 'Application submitted', true, text(pick('submitted_at'))),
  ];
}

export function missingRequired(checks: ReviewCheck[]): ReviewCheck[] {
  return checks.filter((x) => x.required && !x.passed);
}

/** The checks as an admin and an applicant read them: eight things, not fifteen fields. */
export const APPLICATION_PARTS = [
  { key: 'name', step: 1, checks: ['full_name', 'professional_title'] },
  { key: 'registration', step: 2, checks: ['license_type', 'license_number'] },
  { key: 'experience', step: 2, checks: ['years_experience'] },
  { key: 'photo_id', step: 2, checks: ['government_id'] },
  { key: 'photo', step: 3, checks: ['headshot'] },
  { key: 'about', step: 3, checks: ['bio', 'specialties', 'languages'] },
  { key: 'training', step: 4, checks: ['education', 'training'] },
  { key: 'between', step: 7, checks: ['between_session', 'review_cadence'] },
] as const;
export type ApplicationPart = (typeof APPLICATION_PARTS)[number];

export function missingParts(checks: ReviewCheck[]): ApplicationPart[] {
  const failed = new Set(missingRequired(checks).map((c) => c.id));
  return APPLICATION_PARTS.filter((p) => p.checks.some((id) => failed.has(id)));
}
