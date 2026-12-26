import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { channelId } from '@/lib/realtime';
import { Clock3, CheckCircle2, Pencil, UserX } from 'lucide-react';
import { addMinutes, isSameDay, isToday, isTomorrow, isYesterday, parseISO } from 'date-fns';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import sessionsPhoto from '@/assets/landing-forest.webp';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { TherapistSessionCard } from './TherapistSessionCard';
import type { VideoSession } from '@/hooks/useVideoSessions';
import type { Client } from './types';
import { useBookSession } from './useBookSession';
import type { TherapistView } from './TherapistSidebar';
import { LoadFailed } from '@/components/common/LoadFailed';

interface TherapistSessionsViewProps {
  activeClients: Client[];
  /** Lets this view link out to Requests / Availability instead of duplicating them. */
  onNavigate?: (view: TherapistView) => void;
  /** Jumps straight to the Availability section of Profile, open and scrolled into view. */
  onManageAvailability?: () => void;
  onAddClient?: () => void;
  /** Jump to Workspace's Notes tab for this client, after marking a session complete. */
  onOpenSessionNotes?: (clientId: string) => void;
}

type Bucket = 'today' | 'upcoming' | 'past';

const TABS: Bucket[] = ['today', 'upcoming', 'past'];

/**
 * Every session across the whole caseload — today, upcoming and past —
 * with the join link opening 10 minutes before the start time.
 */
export function TherapistSessionsView({ activeClients, onNavigate, onManageAvailability, onAddClient, onOpenSessionNotes }: TherapistSessionsViewProps) {
  const navigate = useNavigate();
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<VideoSession[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [tab, setTab] = useState<Bucket>('today');
  const [touched, setTouched] = useState(false);
  const { startBooking, bookingDialogs } = useBookSession(activeClients, onAddClient);

  const defaultClientName = t('therapistSessionsView.defaultClientName');

  const load = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('therapist_client_video_sessions')
      .select('*')
      .order('scheduled_for', { ascending: true });
    setLoadFailed(!!error);
    if (error) { setLoading(false); return; }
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


  const nextUp = [...buckets.today, ...buckets.upcoming][0];
  const headerLine = buckets.today.length > 0
    ? t('therapistSessionsView.headerToday', '{{count}} today · next {{when}}', { count: buckets.today.length, when: nextUp ? formatDistanceToNow(parseISO(nextUp.scheduled_for), { addSuffix: true }) : '' })
    : nextUp
      ? t('therapistSessionsView.headerNext', 'Next {{when}}', { when: format(parseISO(nextUp.scheduled_for), 'EEE d MMM, HH:mm') })
      : t('therapistSessionsView.headerNone', 'Nothing booked yet');

  // Group the chosen tab's sessions under a day heading.
  const groups: { key: string; label: string; items: VideoSession[] }[] = [];
  for (const s of list) {
    const d = parseISO(s.scheduled_for);
    const key = format(d, 'yyyy-MM-dd');
    let g = groups.find((x) => x.key === key);
    if (!g) {
      const prefix = isToday(d) ? t('therapistSessionsView.today', 'Today') : isTomorrow(d) ? t('therapistSessionsView.tomorrow', 'Tomorrow') : isYesterday(d) ? t('therapistSessionsView.yesterday', 'Yesterday') : null;
      g = { key, label: prefix ? `${prefix} · ${format(d, 'EEEE d MMMM')}` : format(d, 'EEEE d MMMM'), items: [] };
      groups.push(g);
    }
    g.items.push(s);
  }

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full space-y-4">
      <PhotoHeader
        image={sessionsPhoto}
        title={t('therapistSessionsView.title')}
        subtitle={loading ? undefined : headerLine}
        corner={(onManageAvailability || onNavigate) && (
          <button
            type="button"
            onClick={() => (onManageAvailability ? onManageAvailability() : onNavigate?.('profile'))}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-card/90 px-4 text-sm font-semibold text-foreground"
          >
            <Clock3 className="h-4 w-4" aria-hidden="true" /> {t('therapistSessionsView.availability', 'Availability')}
          </button>
        )}
      />

      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-muted/70 p-1" role="tablist" aria-label={t('therapistSessionsView.tabsLabel', 'Which sessions')}>
        {TABS.map((tItem) => (
          <button
            key={tItem}
            type="button"
            role="tab"
            aria-selected={tab === tItem}
            onClick={() => { setTouched(true); setTab(tItem); }}
            className={`rounded-xl px-2 py-2.5 text-sm font-semibold transition-colors ${tab === tItem ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t(`therapistSessionsView.tabs.${tItem}`)}{tItem !== 'past' && buckets[tItem].length > 0 ? ` · ${buckets[tItem].length}` : ''}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : loadFailed && sessions.length === 0 ? (
        <LoadFailed onRetry={() => { void load(); }} />
      ) : list.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-muted-foreground">
            {tab === 'past' ? t('therapistSessionsView.noPastSessions') : t('therapistSessionsView.nothingBooked')}
          </p>
          {tab !== 'past' && (
            <Button type="button" onClick={startBooking} className="mt-4 rounded-full px-6">{t('homeView.bookSession', 'Book a session')}</Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.key} className="space-y-3" aria-label={g.label}>
              <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{g.label}</h2>
              {g.items.map((s) => {
                const clientId = clientIdFor(s.therapist_client_id);
                return (
                  <TherapistSessionCard
                    key={s.id}
                    session={s}
                    clientName={nameFor(s.therapist_client_id)}
                    onJoin={(session) => navigate(`/session/${session.id}`)}
                    onCancel={tab !== 'past' ? cancelSession : undefined}
                    onOpenBrief={onOpenSessionNotes && clientId ? () => onOpenSessionNotes(clientId) : undefined}
                  >
                    {tab === 'past' && s.status === 'scheduled' && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" className="gap-1.5 rounded-full text-xs" onClick={() => markComplete(s, false)}>
                          <CheckCircle2 className="h-3.5 w-3.5" /> {t('therapistSessionsView.markComplete')}
                        </Button>
                        <Button size="sm" className="gap-1.5 rounded-full text-xs" onClick={() => markComplete(s, true)} disabled={!onOpenSessionNotes || !clientId}>
                          <Pencil className="h-3.5 w-3.5" /> {t('therapistSessionsView.completeAndAddNotes')}
                        </Button>
                        <Button size="sm" variant="ghost" className="gap-1.5 rounded-full text-xs text-muted-foreground" onClick={() => markNoShow(s)}>
                          <UserX className="h-3.5 w-3.5" /> {t('therapistSessionsView.markNoShow')}
                        </Button>
                      </div>
                    )}
                  </TherapistSessionCard>
                );
              })}
            </section>
          ))}
        </div>
      )}
      {bookingDialogs}
    </div>
  );
}
