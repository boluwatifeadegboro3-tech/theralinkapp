import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { channelId } from '@/lib/realtime';

interface Waiting { token: string; name: string; count: number }

/**
 * One line on Home while a therapist's invitation is waiting. It opens that
 * exact invitation, and disappears as soon as the person accepts or declines.
 */
export function InvitationWaitingLink() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [waiting, setWaiting] = useState<Waiting | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      try {
        const { data } = await supabase
          .from('client_invitations')
          .select('token, therapist_user_id')
          .eq('invited_user_id', user.id)
          .neq('therapist_user_id', user.id)
          .eq('status', 'pending')
          .gt('expires_at', new Date().toISOString())
          .order('created_at', { ascending: false });
        const rows = (data ?? []) as { token: string; therapist_user_id: string }[];
        if (cancelled) return;
        if (rows.length === 0) { setWaiting(null); return; }
        const { data: therapist } = await supabase
          .from('profiles')
          .select('public_display_name, nickname')
          .eq('id', rows[0].therapist_user_id)
          .maybeSingle();
        if (cancelled) return;
        const p = therapist as { public_display_name?: string | null; nickname?: string | null } | null;
        setWaiting({ token: rows[0].token, name: p?.public_display_name || p?.nickname || '', count: rows.length });
      } catch {
        if (!cancelled) setWaiting(null);
      }
    };
    void load();
    const channel = supabase
      .channel(`home-invite-${user.id}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_invitations', filter: `invited_user_id=eq.${user.id}` }, () => void load())
      .subscribe();
    return () => { cancelled = true; supabase.removeChannel(channel); };
  }, [user]);

  if (!waiting) return null;
  const label = waiting.count > 1
    ? t('invitationLink.many', { count: waiting.count, defaultValue: '{{count}} therapist invitations are waiting' })
    : waiting.name
      ? t('invitationLink.one', { name: waiting.name, defaultValue: '{{name}} invited you to connect' })
      : t('invitationLink.oneNoName', 'A therapist invited you to connect');

  return (
    <Link
      to={waiting.count > 1 ? '/my-therapist' : `/invite/${encodeURIComponent(waiting.token)}`}
      className="flex min-h-14 items-center gap-3 rounded-2xl border border-primary/30 bg-card px-4 text-[15px] font-medium text-foreground tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest" aria-hidden="true">
        <Mail className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">{label}</span>
      <span className="shrink-0 text-[14px] font-semibold text-primary">{t('invitationLink.review', 'Review')}</span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
