import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import type { ApplicantCredential, ApplicantProfileExtras } from './ApplicationDocuments';

export interface Application {
  id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  rejection_reason: string | null;
  full_name: string | null;
  professional_title: string | null;
  phone: string | null;
  website: string | null;
  license_type: string | null;
  license_number: string | null;
  license_state: string | null;
  license_expiry: string | null;
  years_experience: number | null;
  degree: string | null;
  institution: string | null;
  graduation_year: number | null;
  specialties: string[] | null;
  bio: string | null;
  hourly_rate: number | null;
  currency: string | null;
  headshot_url: string | null;
  government_id_url: string | null;
  attachment_urls: string[] | null;
  extras?: ApplicantProfileExtras | null;
  credential?: ApplicantCredential | null;
  profile?: {
    email: string;
    nickname: string | null;
  };
}

/** Bookkeeping, and files shown under Documents. */
const NOT_ANSWERS = new Set([
  'id', 'user_id', 'status', 'submitted_at', 'reviewed_at', 'reviewed_by', 'created_at', 'updated_at', 'rejection_reason',
  'extras', 'credential', 'profile', 'headshot_url', 'government_id_url', 'attachment_urls',
]);

function humanLabel(key: string) {
  return key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** Milestone each submitted field belongs to, so answers read in order. */
const FIELD_GROUP: Record<string, number> = {
  full_name: 1, professional_title: 1, phone: 1, license_type: 2, license_number: 2, license_state: 2, license_expiry: 2,
  years_experience: 2, specialties: 3, bio: 3, hourly_rate: 3, currency: 3, languages: 3, degree: 4, institution: 4, graduation_year: 4, website: 5,
  nickname: 1, practice_modality: 1, current_client_count: 1, between_session_challenges: 1, referral_source: 1,
  licensing_body: 2, years_licensed: 2, accreditation_body: 2, accreditation_number: 2, public_qualifications: 2,
  public_years_experience: 2, discoverable_show_accreditation: 2, insurance_provider: 2,
  public_display_name: 3, public_pronouns: 3, public_modality: 3, public_region: 3, public_bio: 3, therapist_bio: 3,
  public_focus_areas: 3, public_languages: 3, public_session_format: 3, public_fee_amount: 3, public_fee_currency: 3,
  public_sliding_scale: 3, public_availability: 3, public_accepting_clients: 3, public_photo_url: 3,
  therapist_modalities: 3, therapist_how_i_work: 3, therapist_fees_note: 3, availability_summary: 3, typical_availability: 3,
  education_details: 4, education: 4, additional_certifications: 4, professional_memberships: 4, memberships: 4,
  intro_video_url: 5, profile_banner_url: 5, practice_website: 5, social_links: 5,
  office_address: 6, insurance_accepted: 6, session_length_minutes: 6, cancellation_policy: 6, accessibility_info: 6,
  avg_response_time: 6, evening_weekend_availability: 6, free_consultation: 6,
  between_session_model: 7, review_cadence: 7, welcome_message: 7, first_session_expectations: 7, treatment_philosophy: 7,
  lgbtq_affirming: 8, faith_based: 8, cultural_expertise: 8,
};
const SKIP_EXTRA = new Set(['id', 'email', 'licensing_body_dup']);

function formatValue(value: unknown, t: (k: string) => string): string {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? t('therapistApplications.booleanYes') : t('therapistApplications.booleanNo');
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).filter(([, v]) => v).map(([k, v]) => `${humanLabel(k)}: ${String(v)}`).join(' · ');
  }
  return String(value);
}

/**
 * Every answer the therapist submitted (application + profile), grouped by
 * onboarding milestone, so admins can read the whole application in order.
 */
export function AllSubmittedAnswers({ application }: { application: Application }) {
  const { t } = useTranslation('admin');
  const say = useSay();
  const titles = ['', say('Name and title'), say('Registration'), say('Their profile'), say('Education and training'),
    say('Website and links'), say('Sessions'), say('What clients can expect'), say('Who they welcome'), say('Other answers')];
  const merged: Record<string, unknown> = {};
  const add = (src: Record<string, unknown> | null | undefined, skip: (k: string) => boolean) => {
    for (const [k, v] of Object.entries(src ?? {})) {
      if (skip(k) || v === null || v === undefined || v === '') continue;
      if (Array.isArray(v) && v.length === 0) continue;
      if (typeof v === 'object' && !Array.isArray(v) && Object.values(v as object).every((x) => !x)) continue;
      if (!(k in merged)) merged[k] = v;
    }
  };
  add(application as unknown as Record<string, unknown>, (k) => NOT_ANSWERS.has(k));
  add(application.extras as unknown as Record<string, unknown>, (k) => SKIP_EXTRA.has(k) || NOT_ANSWERS.has(k));
  add({ insurance_provider: application.credential?.insurance_provider }, () => false);

  const groups = new Map<number, [string, unknown][]>();
  for (const entry of Object.entries(merged)) {
    const g = FIELD_GROUP[entry[0]] ?? 9;
    groups.set(g, [...(groups.get(g) ?? []), entry]);
  }
  if (groups.size === 0) return null;

  return (
    <div>
      {[...groups.keys()].sort((a, b) => a - b).map((g) => (
        <div key={g} className="border-b border-border/60 py-4 first:pt-0 last:border-b-0 last:pb-0">
          <p className="mb-2 text-[15px] font-semibold text-foreground">
            {titles[g]}
          </p>
          <dl className="grid sm:grid-cols-[minmax(160px,220px)_1fr] gap-x-4 gap-y-2 text-[15px]">
            {groups.get(g)!.map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="text-muted-foreground">{humanLabel(key)}</dt>
                <dd className="text-foreground whitespace-pre-wrap break-words">{formatValue(value, t)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
