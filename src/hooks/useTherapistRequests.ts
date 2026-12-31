import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

export interface TherapistRow { id: string; name: string; photo: string | null; date: string }
export interface InvitationRow extends TherapistRow { token: string }
export interface PastRow extends TherapistRow { what: string }

type Display = { id: string; display_name: string | null; avatar_url: string | null };

/**
 * A client's connections in the making: therapists they asked, therapists who
 * invited them, and what came of earlier ones. Names come from
 * get_therapist_display_for_client, because a client cannot read a therapist's
 * profile row.
 */
export function useTherapistRequests() {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const userId = user?.id;
  const { toast } = useToast();
  const [asked, setAsked] = useState<TherapistRow[]>([]);
  const [invitedBy, setInvitedBy] = useState<InvitationRow[]>([]);
  const [past, setPast] = useState<PastRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    const [reqs, invs, hist] = await Promise.all([
      supabase.from('client_requests').select('id, therapist_user_id, status, created_at, responded_at')
        .eq('client_user_id', userId).order('created_at', { ascending: false }).limit(30),
      // A therapist can also read the invitations they sent, so ask for this person's only.
      supabase.from('client_invitations').select('id, therapist_user_id, status, created_at, responded_at, expires_at, token')
        .eq('invited_user_id', userId).neq('therapist_user_id', userId).order('created_at', { ascending: false }).limit(30),
      supabase.from('connection_history').select('id, therapist_user_id, event, created_at')
        .eq('client_user_id', userId).eq('event', 'disconnected').order('created_at', { ascending: false }).limit(30),
    ]);
    if (reqs.error || invs.error || hist.error) {
      setFailed(true);
      setLoaded(true);
      return;
    }
    const requests = reqs.data ?? [], invitations = invs.data ?? [], endings = hist.data ?? [];
    const ids = [...new Set([...requests, ...invitations, ...endings].map((r) => r.therapist_user_id))];
    const people = new Map<string, Display>();
    if (ids.length > 0) {
      const { data } = await supabase.rpc('get_therapist_display_for_client' as never, { _ids: ids } as never);
      ((data as unknown as Display[] | null) ?? []).forEach((p) => people.set(p.id, p));
    }
    const row = (r: { id: string; therapist_user_id: string }, date: string): TherapistRow => ({
      id: r.id,
      name: people.get(r.therapist_user_id)?.display_name || t('connectionsPage.therapistFallback'),
      photo: people.get(r.therapist_user_id)?.avatar_url ?? null,
      date,
    });
    const now = Date.now();
    const open = (r: { status: string; expires_at: string }) => r.status === 'pending' && new Date(r.expires_at).getTime() > now;
    const REQUEST_END: Record<string, string> = {
      declined: t('connectionsPage.declinedNoHardFeelings'),
      cancelled: t('connectionsPage.youCancelledRequest'),
      expired: t('connectionsPage.requestExpired'),
    };

    setAsked(requests.filter((r) => r.status === 'pending').map((r) => row(r, r.created_at)));
    setInvitedBy(invitations.filter(open).map((r) => ({ ...row(r, r.created_at), token: r.token })));
    setPast([
      ...requests.filter((r) => REQUEST_END[r.status]).map((r) => ({ ...row(r, r.responded_at ?? r.created_at), what: REQUEST_END[r.status] })),
      ...invitations.filter((r) => r.status === 'declined').map((r) => ({ ...row(r, r.responded_at ?? r.created_at), what: t('connectionsPage.invitationDeclined') })),
      ...endings.map((r) => ({ ...row(r, r.created_at), what: t('connectionsPage.disconnectedTitle') })),
    ].sort((a, b) => b.date.localeCompare(a.date)));
    setFailed(false);
    setLoaded(true);
  }, [userId, t]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- loads from the server on mount; state is set when the requests resolve
  useEffect(() => { void load(); }, [load]);

  const cancelRequest = async (id: string) => {
    setBusy(id);
    const { error } = await supabase.from('client_requests')
      .update({ status: 'cancelled', responded_at: new Date().toISOString() }).eq('id', id);
    setBusy(null);
    if (error) toast({ title: t('connectionsPage.couldNotCancel'), variant: 'destructive' });
    else toast({ title: t('connectionsPage.requestCancelled') });
    void load();
  };

  return { asked, invitedBy, past, loaded, failed, busy, load, cancelRequest };
}
