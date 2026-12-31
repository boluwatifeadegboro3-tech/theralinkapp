import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { invokeFn } from '@/lib/invokeFn';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { useToast } from '@/hooks/use-toast';
import { inviteErrorCode, inviteErrorText } from '@/lib/therapistInviteErrors';

export type TherapistInvite = { id: string; therapist_name: string | null; therapist_email: string; status: string; created_at: string; sharing_agreement_id?: string | null };

export const INVITE_STATUS_LABEL: Record<string, string> = { sent: 'Sent', awaiting_approval: 'Waiting for their approval', accepted: 'Accepted' };

/** Invitations a client has sent to their own therapist, with "Send again" and "Cancel". */
export function useTherapistInvites() {
  const say = useSay();
  const { user } = useAuth();
  const userId = user?.id;
  const { toast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [invites, setInvites] = useState<TherapistInvite[]>([]);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase
      .from('client_therapist_invites')
      .select('id, therapist_name, therapist_email, status, created_at, sharing_agreement_id')
      .eq('client_user_id', userId)
      .in('status', ['sent', 'awaiting_approval', 'accepted'])
      .order('created_at', { ascending: false })
      .limit(5);
    setFailed(!!error);
    if (!error) setInvites((data as TherapistInvite[]) ?? []);
    setLoaded(true);
  }, [userId]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads invites from the server on mount; state is set when the request resolves
  useEffect(() => { void load(); }, [load]);

  const sendAgain = async (id: string) => {
    setBusy(id);
    const { data, error } = await invokeFn<{ emailSent?: boolean; error?: string }>('send-client-therapist-invite', { resendInviteId: id });
    setBusy(null);
    if (error || data?.error) {
      toast({ title: say('Not sent'), description: inviteErrorText(say, await inviteErrorCode(data, error)), variant: 'destructive' });
      return;
    }
    toast({
      title: data?.emailSent === true ? say('Invitation emailed again') : say('Invitation saved, email not sent'),
      description: data?.emailSent === true ? say("We'll let you know when they join.") : say('The email could not be sent. Your invitation is saved; please check their email address and try again.'),
      variant: data?.emailSent === true ? 'default' : 'destructive',
    });
    void load();
  };

  const cancel = async (id: string) => {
    setBusy(id);
    const { error } = await supabase.from('client_therapist_invites').update({ status: 'cancelled' }).eq('id', id);
    if (error) toast({ title: say("Couldn't cancel the invitation"), description: say('Please try again.'), variant: 'destructive' });
    setBusy(null);
    void load();
  };

  return { invites, busy, failed, loaded, load, sendAgain, cancel };
}
