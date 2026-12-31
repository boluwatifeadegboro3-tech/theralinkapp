import { describe, it, expect } from 'vitest';
import { EARLIER_AGREEMENTS, sharingAgreementWords, validSharingSignature, inviteEmailWasSent, SHARING_AGREEMENT_VERSION } from '../sharingAgreement';
import { inEnglish } from '@/i18n/plain';
import i18n from '@/i18n';
import { inviteErrorCode } from '../therapistInviteErrors';
describe('sharing agreement and email status', () => {
 it('requires a real signature of 2 to 100 characters', () => { expect(validSharingSignature(' ')).toBe(false); expect(validSharingSignature('A')).toBe(false); expect(validSharingSignature('Sam Tife')).toBe(true); expect(validSharingSignature('a'.repeat(101))).toBe(false); });
 it('holds the words of the current version in place: new words need a new version', () => {
  expect(SHARING_AGREEMENT_VERSION).toBe('2026-12-31.v3');
  expect(sharingAgreementWords(inEnglish, (key) => i18n.t(key, { ns: 'dashboard', lng: 'en' }))).toMatchInlineSnapshot(`
    {
      "always": [
        "Your profile, age, intake answers and goals",
        "Topics you bring to sessions and messages you send them",
        "If something you write suggests you may be in danger, your therapist may get a safety alert, even if you keep your entries private.",
      ],
      "chosen": [
        "Check-ins: How you felt, what you wrote, and your check-up results",
        "Writing and practices: Your journal, exercises, Moments and the steps you finish",
        "Saved moments: Things you captured to remember",
      ],
      "excluded": [
        "Anything you turn off in Privacy or make private, your mood numbers, and your conversations with Thera.",
        "Raw private Thera AI conversations; only information you explicitly copy or save into a shared entry is included",
        "Your password, sign-in codes, payment card details or unrelated private account security information",
        "Other therapists’ private clinical notes or anyone else’s information",
      ],
    }
  `);
 });
 it('keeps the words of every earlier version for downloads', () => {
  expect(Object.keys(EARLIER_AGREEMENTS)).toEqual(['2026-11-27.v1', '2026-12-22.v2']);
  expect(EARLIER_AGREEMENTS['2026-12-22.v2'].included[2]).toMatch(/including ones from before you connect/);
 });
 it('reads the reason a refused request keeps in its reply', async () => {
  expect(await inviteErrorCode(null, { context: { json: async () => ({ error: 'already_invited' }) } })).toBe('already_invited');
  expect(await inviteErrorCode(null, new Error('offline'))).toBeUndefined();
 });
 it('does not report suppressed emails as sent', () => expect(inviteEmailWasSent({ success: false }, null)).toBe(false));
 it('does not report provider failures as sent', () => expect(inviteEmailWasSent(null, new Error('failed'))).toBe(false));
 it('reports an accepted send only when successful', () => expect(inviteEmailWasSent({ success: true }, null)).toBe(true));
});
