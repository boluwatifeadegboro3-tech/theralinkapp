import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  sign: vi.fn(),
  invoke: vi.fn(),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    storage: { from: () => ({ createSignedUrl: state.sign }) },
    functions: { invoke: state.invoke },
  },
}));

import { forgetTherapistPhotoLinks, knownTherapistPhotoLink, therapistPhotoLink, therapistPhotoPath } from '@/lib/therapistPhoto';

const STORED = 'https://x.supabase.co/storage/v1/object/public/therapist-public-photos/abc/photo-1.jpg';

describe('therapist photos are private', () => {
  beforeEach(() => {
    forgetTherapistPhotoLinks();
    state.sign.mockReset();
    state.invoke.mockReset();
  });

  it('finds the file a stored address points to', () => {
    expect(therapistPhotoPath(STORED)).toBe('abc/photo-1.jpg');
    expect(therapistPhotoPath(`${STORED}?v=2`)).toBe('abc/photo-1.jpg');
    expect(therapistPhotoPath('https://example.com/me.jpg')).toBeNull();
  });

  it('never shows the stored address itself, only a short-lived link', async () => {
    state.sign.mockResolvedValue({ data: { signedUrl: 'https://x/signed?token=1' }, error: null });
    expect(knownTherapistPhotoLink(STORED)).toBeNull();
    expect(await therapistPhotoLink(STORED)).toBe('https://x/signed?token=1');
    expect(state.sign).toHaveBeenCalledWith('abc/photo-1.jpg', 3600);
    // Asked once, then reused.
    expect(await therapistPhotoLink(STORED)).toBe('https://x/signed?token=1');
    expect(state.sign).toHaveBeenCalledTimes(1);
  });

  it('shows nothing when the database refuses, such as after a listing is turned off', async () => {
    state.sign.mockResolvedValue({ data: null, error: { message: 'Object not found' } });
    expect(await therapistPhotoLink(STORED)).toBeNull();
    expect(state.invoke).not.toHaveBeenCalled();
  });

  it('lets someone holding an invitation link see the inviting therapist', async () => {
    state.sign.mockResolvedValue({ data: null, error: { message: 'Object not found' } });
    state.invoke.mockResolvedValue({ data: { url: 'https://x/invited' }, error: null });
    expect(await therapistPhotoLink(STORED, 'invite-token')).toBe('https://x/invited');
    expect(state.invoke).toHaveBeenCalledWith('therapist-photo', { body: { token: 'invite-token' } });
  });

  it('leaves other images as they are', async () => {
    expect(await therapistPhotoLink('https://example.com/me.jpg')).toBe('https://example.com/me.jpg');
    expect(state.sign).not.toHaveBeenCalled();
  });
});
