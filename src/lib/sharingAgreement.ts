import type { Say } from '@/i18n/plain';
import { FIRST_AGREEMENT } from './sharingAgreementFirst';

export const SHARING_AGREEMENT_VERSION = '2026-12-31.v3';

/** The current agreement, in English; `sharingAgreementWords` gives it in the person's language. */
const PROFILE = 'Your profile, age, intake answers and goals';
const EXCLUDED = [
  'Anything you turn off in Privacy or make private',
  'Raw private Thera AI conversations; only information you explicitly copy or save into a shared entry is included',
  'Your password, sign-in codes, payment card details or unrelated private account security information',
  'Other therapists’ private clinical notes or anyone else’s information',
] as const;

/**
 * What the current agreement covers. What someone can choose uses the very
 * words of the question they are asked after connecting (`sharingChoice`), so
 * the two never drift apart. Changing any of these words needs a new version,
 * with the old words kept below; a test holds the English in place.
 */
export function sharingAgreementWords(say: Say, dashboard: (key: string) => string) {
  const kind = (id: string) => `${dashboard(`sharingChoice.${id}`)}: ${dashboard(`sharingChoice.${id}Body`)}`;
  return {
    always: [say(PROFILE), say('Topics you bring to sessions and messages you send them'), dashboard('sharingChoice.safety')],
    chosen: [kind('checkIns'), kind('practices'), kind('moments')],
    excluded: [dashboard('connectSharing.neverSees'), ...EXCLUDED.slice(1).map((line) => say(line))],
  };
}

const EARLIER_SHARED = 'Coping plans, topics you bring to sessions and relevant safety flags';
const EARLIER_PROGRAMME = 'Programme activity, assignments and assessments';

/** The words of agreements people confirmed before, so a download always shows what they agreed to. */
export const EARLIER_AGREEMENTS: Record<string, { included: readonly string[]; excluded: readonly string[] }> = {
  '2026-11-27.v1': FIRST_AGREEMENT,
  '2026-12-22.v2': {
    included: [
      PROFILE,
      'Check-ins: your feeling words and what you wrote, never your mood, stress, sleep or energy numbers',
      'Moments, journal entries and saved exercises, including ones from before you connect, unless you turn them off in Privacy or make one private',
      'Entries from before December 2026 only if you choose to share them',
      EARLIER_PROGRAMME,
      EARLIER_SHARED,
    ],
    excluded: EXCLUDED,
  },
};

export const validSharingSignature = (value: string) => value.trim().length >= 2 && value.trim().length <= 100;
export function inviteEmailWasSent(result: { success?: boolean } | null | undefined, error: unknown): boolean {
  return !error && result?.success === true;
}
