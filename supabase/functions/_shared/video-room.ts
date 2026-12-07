// Rules for handing out call links. The video service makes one locked room
// per session with two links: the host link lets people in, the guest link
// knocks. Only the session's therapist may ever receive the host link.

export interface RoomLinks {
  room_url: string;
  host_room_url: string;
}

export interface SessionParties {
  therapist_user_id: string;
  client_user_id: string | null;
}

/** The link this person may use for this session, or null when they are not part of it. */
export function callLinkFor(parties: SessionParties, callerId: string, room: RoomLinks): string | null {
  if (!callerId) return null;
  if (callerId === parties.therapist_user_id) return room.host_room_url;
  if (parties.client_user_id && callerId === parties.client_user_id) return room.room_url;
  return null;
}

/**
 * Rooms close two hours after the booked end so a session that runs over is
 * not cut off, and never less than an hour from now.
 */
export function roomEndsAt(scheduledFor: string, durationMinutes: number | null, now: Date = new Date()): Date {
  const minutes = durationMinutes && durationMinutes > 0 ? durationMinutes : 50;
  const afterSession = new Date(scheduledFor).getTime() + (minutes + 120) * 60_000;
  return new Date(Math.max(afterSession, now.getTime() + 60 * 60_000));
}
