import { supabase } from '@/integrations/supabase/client';

/**
 * Best-effort email to a therapist when a client asks to connect. Used by every
 * path that creates a connection request, so a request is never silent.
 */
export async function notifyTherapistOfConnectionRequest(
  therapistUserId: string,
  clientUserId: string,
  requestId?: string,
  note?: string,
) {
  try {
    const [{ data: therapistProfile }, { data: clientProfile }] = await Promise.all([
      supabase.from('profiles').select('email, nickname').eq('id', therapistUserId).single(),
      supabase.from('profiles').select('nickname, email').eq('id', clientUserId).single(),
    ]);
    if (!therapistProfile?.email) return;
    await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'therapist-new-connection-request',
        recipientEmail: therapistProfile.email,
        idempotencyKey: `connection-request-${requestId ?? `${clientUserId}-${therapistUserId}`}`,
        templateData: {
          therapistName: therapistProfile.nickname || 'there',
          clientName: clientProfile?.nickname || 'A new client',
          clientEmail: clientProfile?.email || '',
          note: note?.trim() || '',
          openUrl: 'https://theralinkapp.me/therapist?tab=requests',
        },
      },
    });
  } catch {
    /* non-blocking */
  }
}
