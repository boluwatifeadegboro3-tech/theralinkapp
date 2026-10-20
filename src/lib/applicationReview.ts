/**
 * Approval readiness for therapist applications. These checks are the
 * minimum an admin must see before a therapist can be listed. Items marked
 * `required` block approval; the rest are advisory.
 */
export interface ReviewInput {
  full_name?: string | null;
  professional_title?: string | null;
  license_type?: string | null;
  license_number?: string | null;
  licensing_body?: string | null;
  license_state?: string | null;
  license_expiry?: string | null;
  country?: string | null;
  years_experience?: number | null;
  degree?: string | null;
  institution?: string | null;
  specialties?: string[] | null;
  bio?: string | null;
  government_id_url?: string | null;
  headshot_url?: string | null;
  attachment_urls?: string[] | null;
  phone?: string | null;
  credential?: { document_urls?: string[] | null; insurance_provider?: string | null } | null;
}

export interface ReviewCheck {
  id: string;
  label: string;
  required: boolean;
  passed: boolean;
  detail?: string;
}

const filled = (v?: string | null) => !!v && v.trim().length > 0;

export function reviewApplication(app: ReviewInput, today: Date = new Date()): ReviewCheck[] {
  const expiry = app.license_expiry ? new Date(app.license_expiry) : null;
  const expiryValid = !!expiry && !Number.isNaN(expiry.getTime());
  const docs = [...(app.attachment_urls ?? []), ...(app.credential?.document_urls ?? [])];
  const bioLen = (app.bio ?? '').trim().length;

  return [
    { id: 'name', label: 'Full legal name', required: true, passed: filled(app.full_name) },
    { id: 'title', label: 'Professional title', required: true, passed: filled(app.professional_title) },
    { id: 'license_type', label: 'Licence or registration type', required: true, passed: filled(app.license_type) },
    { id: 'license_number', label: 'Licence or registration number', required: true, passed: filled(app.license_number) },
    { id: 'licensing_body', label: 'Licensing or registration body', required: true, passed: filled(app.licensing_body) },
    { id: 'jurisdiction', label: 'Country or region of practice', required: true, passed: filled(app.country) || filled(app.license_state) },
    {
      id: 'license_expiry', label: 'Licence in date', required: true,
      passed: expiryValid && (expiry as Date).getTime() > today.getTime(),
      detail: !expiryValid ? 'No expiry date given' : (expiry as Date) <= today ? 'Licence has expired' : undefined,
    },
    { id: 'government_id', label: 'Government photo ID uploaded', required: true, passed: filled(app.government_id_url) },
    { id: 'documents', label: 'Licence or qualification document uploaded', required: true, passed: docs.length > 0 },
    { id: 'insurance', label: 'Professional indemnity insurance provider', required: true, passed: filled(app.credential?.insurance_provider) },
    { id: 'qualification', label: 'Qualification and institution', required: true, passed: filled(app.degree) && filled(app.institution) },
    { id: 'phone', label: 'Contact phone number', required: true, passed: filled(app.phone) },
    { id: 'bio', label: 'Bio of at least 100 characters', required: false, passed: bioLen >= 100 },
    { id: 'specialties', label: 'At least one speciality', required: false, passed: (app.specialties?.length ?? 0) > 0 },
    { id: 'experience', label: 'Years of experience given', required: false, passed: app.years_experience != null },
    { id: 'headshot', label: 'Profile photo', required: false, passed: filled(app.headshot_url) },
  ];
}

export function missingRequired(checks: ReviewCheck[]): ReviewCheck[] {
  return checks.filter((c) => c.required && !c.passed);
}
