import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { CalendarDays, Inbox, Clock3, CheckCircle2, Pencil, UserX } from 'lucide-react';
import { addMinutes, isSameDay, parseISO } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { VideoSessionCard } from '@/components/communication';
import type { VideoSession } from '@/hooks/useVideoSessions';
import type { Client } from './types';
import type { TherapistView } from './TherapistSidebar';

interface TherapistSessionsViewProps {
  activeClients: Client[];
  /** Lets this view link out to Requests / Availability instead of duplicating them. */
  onNavigate?: (view: TherapistView) => void;
  /** Jumps straight to the Availability section of Profile, open and scrolled into view. */
  onManageAvailability?: () => void;
  /** Jump to Workspace's Notes tab for this client, after marking a session complete. */
  onOpenSessionNotes?: (clientId: string) => void;
}

type Bucket = 'today' | 'upcoming' | 'past';

const TABS: Bucket[] = ['today', 'upcoming', 'past'];

/**
 * Every session across the whole caseload — today, upcoming and past —
 * with the join link opening 10 minutes before the start time.
 */
export function TherapistSessionsView({ activeClients, onNavigate, onManageAvailability, onOpenSessionNotes }: TherapistSessionsViewProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<VideoSession[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Bucket>('today');
  const [touched, setTouched] = useState(false);

  const defaultClientName = t('therapistSessionsView.defaultClientName');

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_client_video_sessions')
      .select('*')
      .order('scheduled_for', { ascending: true });
    setSessions((data as VideoSession[]) || []);

    // Resolve client names independently of the loaded caseload so a session
    // never renders nameless (or gets hidden) just because the list lagged.
    const { data: tcs } = await (supabase as any)
      .from('therapist_clients')
      .select('id, client_user_id')
      .eq('therapist_user_id', user.id);
    const rows = (tcs || []) as { id: string; client_user_id: string }[];
    if (rows.length > 0) {
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, nickname, public_display_name')
        .in('id', rows.map((r) => r.client_user_id));
      const byUser = new Map(
        ((profs || []) as any[]).map((p) => [p.id, p.public_display_name || p.nickname || defaultClientName]),
      );
      setNames(Object.fromEntries(rows.map((r) => [r.id, byUser.get(r.client_user_id) || defaultClientName])));
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    load();
    const channel = supabase
      .channel(`therapist-sessions-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'therapist_client_video_sessions' },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [user]);

  const nameFor = (tcId: string) =>
    names[tcId] ||
    activeClients.find((c) => c.therapistClientId === tcId)?.profile?.nickname ||
    defaultClientName;

  const buckets = useMemo(() => {
    const now = new Date();
    const today: VideoSession[] = [];
    const upcoming: VideoSession[] = [];
    const past: VideoSession[] = [];
    for (const s of sessions) {
      const start = parseISO(s.scheduled_for);
      const end = addMinutes(start, s.duration_minutes || 50);
      const live = !['cancelled', 'completed', 'no_show', 'deleted'].includes(String(s.status));
      // An in-progress session stays under Today until it actually ends.
      if (live && isSameDay(start, now) && end > now) today.push(s);
      else if (live && end > now) upcoming.push(s);
      else past.push(s);
    }
    past.reverse();
    return { today, upcoming, past };
  }, [sessions]);

  // Land on a tab that actually has something in it.
  useEffect(() => {
    if (loading || touched) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time tab auto-selection once data has loaded, gated by `touched` (user interaction state, not computable during render)
    if (buckets.today.length === 0 && buckets.upcoming.length > 0) setTab('upcoming');
    else if (buckets.today.length === 0 && buckets.upcoming.length === 0 && buckets.past.length > 0)
      setTab('past');
  }, [loading, touched, buckets]);

  const cancelSession = async (id: string) => {
    const { error } = await supabase.functions.invoke('cancel-session', {
      body: { video_session_id: id, reason: 'cancel' },
    });
    if (error) {
      toast({ title: t('therapistSessionsView.cancelFailedTitle'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: t('therapistSessionsView.cancelledTitle'), description: t('therapistSessionsView.cancelledDesc') });
    load();
  };

  const clientIdFor = (tcId: string) =>
    activeClients.find((c) => c.therapistClientId === tcId)?.client_user_id;

  const markComplete = async (session: VideoSession, openNotes: boolean) => {
    const { error } = await supabase
      .from('therapist_client_video_sessions')
      .update({ status: 'completed' })
      .eq('id', session.id);
    if (error) {
      toast({ title: t('therapistSessionsView.updateErrorTitle'), description: t('therapistSessionsView.updateErrorDesc'), variant: 'destructive' });
      return;
    }
    toast({ title: t('therapistSessionsView.markedCompleteTitle'), description: openNotes ? t('therapistSessionsView.markedCompleteAddNotes') : undefined });
    load();
    if (openNotes) {
      const clientId = clientIdFor(session.therapist_client_id);
      if (clientId) onOpenSessionNotes?.(clientId);
    }
  };

  const markNoShow = async (session: VideoSession) => {
    const { error } = await supabase
      .from('therapist_client_video_sessions')
      .update({ status: 'no_show' })
      .eq('id', session.id);
    if (error) {
      toast({ title: t('therapistSessionsView.updateErrorTitle'), description: t('therapistSessionsView.updateErrorDesc'), variant: 'destructive' });
      return;
    }
    toast({ title: t('therapistSessionsView.markedNoShowTitle') });
    load();
  };

  const list = buckets[tab];


  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full space-y-4">
      <header>
        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" /> {t('therapistSessionsView.title')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('therapistSessionsView.subtitle')}
        </p>
        {onNavigate && (
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              type="button"
              onClick={() => onNavigate('requests')}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
            >
              <Inbox className="h-3.5 w-3.5" /> {t('therapistSessionsView.viewRequests')}
            </button>
            <button
              type="button"
              onClick={() => (onManageAvailability ? onManageAvailability() : onNavigate('profile'))}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
            >
              <Clock3 className="h-3.5 w-3.5" /> {t('therapistSessionsView.manageAvailability')}
            </button>
          </div>
        )}
      </header>

      <div className="flex gap-1.5">
        {TABS.map((tItem) => (
          <button
            key={tItem}
            onClick={() => setTab(tItem)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              tab === tItem
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-muted-foreground border-border hover:border-primary/40'
            }`}
          >
            {t(`therapistSessionsView.tabs.${tItem}`)} ({buckets[tItem].length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">
          {tab === 'past' ? t('therapistSessionsView.noPastSessions') : t('therapistSessionsView.nothingBooked')}
        </p>
      ) : (
        <div className="space-y-3">
          {list.map((s) => (
            <div key={s.id} className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground px-1">
                {nameFor(s.therapist_client_id)} · {format(parseISO(s.scheduled_for), 'EEE d MMM')}
              </p>
              <VideoSessionCard
                session={s}
                onJoin={(session) =>
                  window.open(session.join_url || `https://meet.jit.si/${session.room_name}`, '_blank')
                }
                onCancel={cancelSession}
                showCancelButton={tab !== 'past'}
              />
              {tab === 'past' && s.status === 'scheduled' && (
                <div className="flex gap-2 px-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs"
                    onClick={() => markComplete(s, false)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {t('therapistSessionsView.markComplete')}
                  </Button>
                  <Button
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => markComplete(s, true)}
                    disabled={!onOpenSessionNotes || !clientIdFor(s.therapist_client_id)}
                  >
                    <Pencil className="h-3.5 w-3.5" /> {t('therapistSessionsView.completeAndAddNotes')}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1.5 text-xs text-muted-foreground"
                    onClick={() => markNoShow(s)}
                  >
                    <UserX className="h-3.5 w-3.5" /> {t('therapistSessionsView.markNoShow')}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
