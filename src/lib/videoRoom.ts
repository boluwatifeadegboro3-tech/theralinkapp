import { supabase } from '@/integrations/supabase/client';

export type CallLink =
  /** The video service made a room: use this link. */
  | { kind: 'provider'; url: string }
  /** No video service is set up yet: keep the previous link. */
  | { kind: 'legacy' }
  /** The video service is set up but could not open the room. */
  | { kind: 'error' };

/** Asks the server for this person's link to a session's call room. */
export async function fetchCallLink(videoSessionId: string): Promise<CallLink> {
  try {
    const { data, error } = await supabase.functions.invoke('video-room', { body: { video_session_id: videoSessionId } });
    if (error) return { kind: 'error' };
    if (data?.configured === false) return { kind: 'legacy' };
    if (data?.configured === true && typeof data.url === 'string' && data.url.startsWith('https://')) {
      return { kind: 'provider', url: data.url };
    }
    return { kind: 'error' };
  } catch {
    return { kind: 'error' };
  }
}
