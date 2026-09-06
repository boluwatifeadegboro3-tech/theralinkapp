import { supabase } from '@/integrations/supabase/client';

/**
 * Asks the server to email the therapist that a new connection request is
 * waiting. The email itself is composed server-side and contains no sensitive
 * data: first name only, no message, no contact details.
 */
export async function notifyTherapistOfConnectionRequest(requestId: string | null | undefined) {
  if (!requestId) return;
  try {
    const { error } = await supabase.functions.invoke('notify-therapist-client-request', {
      body: { requestId },
    });
    if (error) console.error('Could not notify therapist of connection request', error);
  } catch (e) {
    console.error('Could not notify therapist of connection request', e);
  }
}
