import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { useEffect, useState, useCallback } from 'react';
import { channelId } from '@/lib/realtime';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, Clock } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/dateFormat';
interface InvitationRow {
  id: string;
  token: string;
  therapist_user_id: string;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'cancelled';
  expires_at: string;
  created_at: string;
  therapist?: {
    public_display_name: string | null;
    nickname: string | null;
    public_photo_url: string | null;
    public_modality: string | null;
  } | null;
}

/**
 * Compact card shown on the client dashboard when the signed-in user has
 * one or more pending therapist invitations. Accept/decline are routed to
 * the /invite/:token page so the full flow (with personal message + terms)
 * is respected — never one-click auto-connect from a dashboard button.
 */
export function PendingInvitationsCard({
  onVisibilityChange,
}: {
  /** Lets a parent section (e.g. "Your support") hide its own header when
   * every card inside it has nothing to show. */
  onVisibilityChange?: (visible: boolean) => void;
} = {}) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<InvitationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loading) onVisibilityChange?.(rows.length > 0);
  }, [loading, rows.length, onVisibilityChange]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    // try/finally so a thrown network error (not just a normal {error} result)
    // can never strand `loading` true forever — that would permanently
    // withhold this card's visibility report to the "Your support" section,
    // leaving its header stuck showing with nothing underneath.
    try {
      // RLS also permits therapists to read invitations they SENT. This
      // incoming card must explicitly select the current recipient only.
      const { data: invites } = await supabase
        .from('client_invitations')
        .select('id, token, therapist_user_id, message, status, expires_at, created_at')
        .eq('invited_user_id', user.id)
        .neq('therapist_user_id', user.id)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      const list = (invites ?? []) as InvitationRow[];
      if (list.length === 0) {
        setRows([]);
        return;
      }
      const therapistIds = Array.from(new Set(list.map((r) => r.therapist_user_id)));
      const { data: therapists } = await supabase
        .from('profiles')
        .select('id, public_display_name, nickname, public_photo_url, public_modality')
        .in('id', therapistIds);
      const map = new Map((therapists ?? []).map((t: any) => [t.id, t]));
      setRows(list.map((r) => ({ ...r, therapist: map.get(r.therapist_user_id) ?? null })));
    } catch (e) {
      console.warn('PendingInvitationsCard load failed', e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside load run after its awaited calls resolve, not synchronously in this effect
    load();
    let t: any;
    const debounced = () => { clearTimeout(t); t = setTimeout(load, 250); };
    // Mirrors the RLS policy on client_invitations (invited_user_id = auth.uid()
    // OR invited_email = the user's email) — realtime filters can't express an
    // OR, so this is two listeners instead of one unfiltered one.
    let channel = supabase
      .channel(`client-invites-${user.id}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_invitations', filter: `invited_user_id=eq.${user.id}` }, debounced)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'therapist_clients', filter: `client_user_id=eq.${user.id}` }, debounced);
    if (user.email) {
      channel = channel.on('postgres_changes', { event: '*', schema: 'public', table: 'client_invitations', filter: `invited_email=eq.${user.email.toLowerCase()}` }, debounced);
    }
    channel.subscribe();
    return () => { clearTimeout(t); supabase.removeChannel(channel); };
  }, [load, user]);

  if (loading || rows.length === 0) return null;

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-primary" />
          <CardTitle className="text-base">
            {t('pendingInvitationsCard.title', { count: rows.length })}
          </CardTitle>
        </div>
        <CardDescription>{t('pendingInvitationsCard.subtitle')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.map((r) => {
          const name = r.therapist?.public_display_name || r.therapist?.nickname || t('pendingInvitationsCard.defaultTherapistName');
          return (
            <Button
              key={r.id}
              variant="outline"
              onClick={() => navigate(`/invite/${r.token}`)}
              className="h-auto w-full justify-start gap-3 whitespace-normal p-3 rounded-lg bg-card text-left"
            >
              <TherapistPhotoImg
                src={r.therapist?.public_photo_url}
                alt=""
                className="w-10 h-10 rounded-full object-cover shrink-0"
                fallback={<div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <UserPlus className="h-5 w-5 text-primary" />
                  </div>}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate">{name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {r.therapist?.public_modality || t('pendingInvitationsCard.invitedYouToConnect')}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {t('pendingInvitationsCard.expires', { time: formatDistanceToNow(new Date(r.expires_at), { addSuffix: true }) })}
                </p>
              </div>
              <span className="shrink-0 text-sm">{t('pendingInvitationsCard.review')}</span>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
