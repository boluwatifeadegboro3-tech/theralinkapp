export const SHARING_AGREEMENT_VERSION = '2026-12-22.v2';
export const SHARING_INCLUDED = [
  'Your profile, age, intake answers and goals',
  'Check-ins: your feeling words and what you wrote, never your mood, stress, sleep or energy numbers',
  'Moments, journal entries and saved exercises, including ones from before you connect, unless you turn them off in Privacy or make one private',
  'Entries from before December 2026 only if you choose to share them',
  'Programme activity, assignments and assessments',
  'Coping plans, topics you bring to sessions and relevant safety flags',
] as const;
export const SHARING_EXCLUDED = [
  'Anything you turn off in Privacy or make private',
  'Raw private Thera AI conversations; only information you explicitly copy or save into a shared entry is included',
  'Your password, sign-in codes, payment card details or unrelated private account security information',
  'Other therapists’ private clinical notes or anyone else’s information',
] as const;
export const validSharingSignature = (value: string) => value.trim().length >= 2 && value.trim().length <= 100;
export function inviteEmailWasSent(result: { success?: boolean } | null | undefined, error: unknown): boolean {
  return !error && result?.success === true;
}