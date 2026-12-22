import { describe, it, expect } from 'vitest';
import { validSharingSignature, inviteEmailWasSent, SHARING_AGREEMENT_VERSION } from '../sharingAgreement';
describe('sharing agreement and email status', () => {
 it('requires a real signature of 2 to 100 characters', () => { expect(validSharingSignature(' ')).toBe(false); expect(validSharingSignature('A')).toBe(false); expect(validSharingSignature('Sam Tife')).toBe(true); expect(validSharingSignature('a'.repeat(101))).toBe(false); });
 it('records an explicit version for signed consent', () => expect(SHARING_AGREEMENT_VERSION).toBe('2026-12-22.v2'));
 it('does not report suppressed emails as sent', () => expect(inviteEmailWasSent({ success: false }, null)).toBe(false));
 it('does not report provider failures as sent', () => expect(inviteEmailWasSent(null, new Error('failed'))).toBe(false));
 it('reports an accepted send only when successful', () => expect(inviteEmailWasSent({ success: true }, null)).toBe(true));
});
