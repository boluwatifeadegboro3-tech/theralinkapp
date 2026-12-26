import { createECDH, createDecipheriv, createHmac, randomBytes, webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { decidePush, insideAvailability, insideQuietHours, pushAllowedByPrefs, pushCategory, pushText } from '../../../supabase/functions/_shared/notification-push-rules';
import { encryptPushPayload } from '../../../supabase/functions/_shared/push-encrypt';

const hkdf = (salt: Buffer, ikm: Buffer, info: Buffer, len: number) => {
  const prk = createHmac('sha256', salt).update(ikm).digest();
  return createHmac('sha256', prk).update(Buffer.concat([info, Buffer.from([1])])).digest().subarray(0, len);
};

describe('push encryption (RFC 8291 aes128gcm)', () => {
  // The browser test setup swaps crypto out; the server uses real WebCrypto.
  beforeAll(() => { vi.stubGlobal('crypto', webcrypto); });

  it('produces a body the browser can decrypt with its keys', async () => {
    const ua = createECDH('prime256v1');
    ua.generateKeys();
    const auth = randomBytes(16);
    const message = JSON.stringify({ title: 'Hello', body: 'Open Theralink to read it.' });
    const body = Buffer.from(await encryptPushPayload(new TextEncoder().encode(message), {
      p256dh: ua.getPublicKey().toString('base64url'),
      auth: auth.toString('base64url'),
    }));

    // Decrypt the way a browser does.
    const salt = body.subarray(0, 16);
    const idLen = body[20];
    const asPublic = body.subarray(21, 21 + idLen);
    const cipher = body.subarray(21 + idLen);
    const shared = ua.computeSecret(asPublic);
    const ikm = hkdf(auth, shared, Buffer.concat([Buffer.from('WebPush: info\0'), ua.getPublicKey(), asPublic]), 32);
    const cek = hkdf(salt, ikm, Buffer.from('Content-Encoding: aes128gcm\0'), 16);
    const nonce = hkdf(salt, ikm, Buffer.from('Content-Encoding: nonce\0'), 12);
    const decipher = createDecipheriv('aes-128-gcm', cek, nonce);
    decipher.setAuthTag(cipher.subarray(cipher.length - 16));
    const plain = Buffer.concat([decipher.update(cipher.subarray(0, cipher.length - 16)), decipher.final()]);
    expect(plain[plain.length - 1]).toBe(2);
    expect(plain.subarray(0, plain.length - 1).toString()).toBe(message);
  });
});

describe('which notifications become a push', () => {
  it('sorts kinds into the switches people see', () => {
    expect(pushCategory('risk_flag')).toBe('safety');
    expect(pushCategory('client_message')).toBe('messages');
    expect(pushCategory('therapist_message')).toBe('messages');
    expect(pushCategory('session_request')).toBe('sessions');
    expect(pushCategory('client_connected')).toBe('connections');
    expect(pushCategory('payment_received')).toBe('money');
    expect(pushCategory('discoverability_decision')).toBe('system');
  });

  it('follows the switches, but safety and payments always go', () => {
    const off = { push_messages: false, push_new_connection: false, push_session_request: false, push_system_updates: false };
    expect(pushAllowedByPrefs('client_message', off)).toBe(false);
    expect(pushAllowedByPrefs('client_connected', off)).toBe(false);
    expect(pushAllowedByPrefs('session_request', off)).toBe(false);
    expect(pushAllowedByPrefs('discoverability_decision', off)).toBe(false);
    expect(pushAllowedByPrefs('risk_flag', off)).toBe(true);
    expect(pushAllowedByPrefs('payment_received', off)).toBe(true);
    expect(pushAllowedByPrefs('client_message', null)).toBe(true);
  });

  it('holds pushes outside availability windows, including overnight ones', () => {
    const windows = [{ day: 1, start: '09:00', end: '17:00' }, { day: 5, start: '22:00', end: '02:00' }];
    expect(insideAvailability(windows, 1, 10 * 60)).toBe(true);
    expect(insideAvailability(windows, 1, 18 * 60)).toBe(false);
    expect(insideAvailability(windows, 5, 23 * 60)).toBe(true);
    expect(insideAvailability(windows, 6, 60)).toBe(true);
    expect(insideAvailability([], 3, 3 * 60)).toBe(true);
    const base = { ageMs: 60_000, prefs: null, windows, weekday: 1, minuteOfDay: 18 * 60 };
    expect(decidePush({ ...base, kind: 'client_message' })).toBe('wait');
    expect(decidePush({ ...base, kind: 'risk_flag' })).toBe('send');
    expect(decidePush({ ...base, kind: 'client_message', ageMs: 25 * 3600_000 })).toBe('skip');
  });

  it('never puts message or safety words on the lock screen', () => {
    expect(pushText('client_message', 'New message from a client', 'I feel awful today')).toEqual({ title: 'New message from a client', body: 'Open Theralink to read it.' });
    expect(pushText('risk_flag', 'Client risk alert', 'mentions self-harm').body).toBe('Open Theralink to read it.');
    expect(pushText('session_request_accepted', 'Session confirmed', 'Tue 3pm').body).toBe('Tue 3pm');
  });
});

describe('quiet hours', () => {
  const night = { from: '22:00:00', until: '08:00:00' };
  const at = (h: number, m = 0) => h * 60 + m;
  const input = { ageMs: 0, prefs: {}, weekday: 1, quiet: night };

  it('run past midnight, and mean nothing until both ends are set', () => {
    expect([at(21, 59), at(22), at(3), at(7, 59), at(8)].map((m) => insideQuietHours(night, m))).toEqual([false, true, true, true, false]);
    expect(insideQuietHours({ from: '13:00', until: '14:00' }, at(13, 30))).toBe(true);
    expect(insideQuietHours(null, at(3))).toBe(false);
    expect(insideQuietHours({ from: '22:00', until: null }, at(23))).toBe(false);
  });

  it('hold ordinary alerts until they end, then send them', () => {
    expect(decidePush({ ...input, kind: 'therapist_message', minuteOfDay: at(3) })).toBe('wait');
    expect(decidePush({ ...input, kind: 'therapist_message', minuteOfDay: at(8) })).toBe('send');
  });

  it('never hold safety alerts or a reminder at the time someone chose', () => {
    for (const kind of ['risk_flag', 'self_reminder', 'daily_quote', 'weekly_progress_summary']) {
      expect(decidePush({ ...input, kind, minuteOfDay: at(23) })).toBe('send');
    }
  });
});
