import { describe, expect, it } from 'vitest';
import { callLinkFor, roomEndsAt } from '../../../supabase/functions/_shared/video-room';

const parties = { therapist_user_id: 'therapist-1', client_user_id: 'client-1' };
const room = { room_url: 'https://x.whereby.com/guest', host_room_url: 'https://x.whereby.com/guest?roomKey=host' };

describe('session call links', () => {
  it('gives the host link only to the session therapist', () => {
    expect(callLinkFor(parties, 'therapist-1', room)).toBe(room.host_room_url);
    expect(callLinkFor(parties, 'client-1', room)).toBe(room.room_url);
  });

  it('gives no link to anyone outside the session', () => {
    expect(callLinkFor(parties, 'another-therapist', room)).toBeNull();
    expect(callLinkFor(parties, '', room)).toBeNull();
    expect(callLinkFor({ therapist_user_id: 'therapist-1', client_user_id: null }, 'client-1', room)).toBeNull();
  });

  it('keeps the room open two hours past the booked end', () => {
    const now = new Date('2026-12-08T09:55:00Z');
    expect(roomEndsAt('2026-12-08T10:00:00Z', 50, now).toISOString()).toBe('2026-12-08T12:50:00.000Z');
  });

  it('never closes a room less than an hour from now', () => {
    const now = new Date('2026-12-08T13:00:00Z');
    expect(roomEndsAt('2026-12-08T10:00:00Z', 50, now).toISOString()).toBe('2026-12-08T14:00:00.000Z');
  });
});
