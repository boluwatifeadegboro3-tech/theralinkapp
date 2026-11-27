export const SHARING_AGREEMENT_VERSION = '2026-11-27.v1';
export const SHARING_INCLUDED = [
  'Your profile, age, intake answers and goals',
  'All past and future check-ins, mood ratings and Wellbeing Scores',
  'All past and future Moments, journal entries and reflections, including entries previously marked private',
  'Saved Toolkit exercises, programme activity, assignments and assessments',
  'Coping plans, topics you bring to sessions and relevant safety flags',
] as const;
export const SHARING_EXCLUDED = [
  'Raw private Thera AI conversations; only information you explicitly copy or save into a shared entry is included',
  'Your password, sign-in codes, payment card details or unrelated private account security information',
  'Other therapists’ private clinical notes or anyone else’s information',
] as const;
export const validSharingSignature = (value: string) => value.trim().length >= 2 && value.trim().length <= 100;
export function inviteEmailWasSent(result: { success?: boolean } | null | undefined, error: unknown): boolean {
  return !error && result?.success === true;
}