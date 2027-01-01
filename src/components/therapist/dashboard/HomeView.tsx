import { clientPagePath } from '@/lib/clientPagePath';
import { WaitingRequestsNudge } from '../WaitingRequestsNudge';
import { useBookSession } from '../useBookSession';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { parseISO, startOfDay, endOfDay, differenceInMinutes } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { MessageCircle, CalendarPlus, ChevronDown, Briefcase } from 'lucide-react';
import { lastWorkspaceClient, pickWorkspaceClient } from '@/lib/lastWorkspaceClient';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import type { Client, Assignment } from '../types';
import { CredentialReverificationBanner } from '../CredentialReverificationBanner';
import { ClientTriageList } from '../ClientTriageList';
import { therapistFullName } from '@/lib/therapistName';
import { Link, useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useSay } from '@/i18n/plain';
import { SetupChecklist } from './SetupChecklist';
import homePhoto from '@/assets/topic-overthinking.webp';

interface HomeViewProps {
  activeClients: Client[];
  assignments: Assignment[];
  sessionsThisWeek: number;
  onSelectClient: (client: Client) => void;
  onInviteClick: () => void;
  onRemoveDemoClients?: () => void | Promise<void>;
  onAddExampleClient?: () => void;
  /** Opens another console section (Clients, Messages). */
  onOpenView?: (view: 'clients' | 'messages') => void;
}

interface SessionRow {
  id: string;
  scheduled_for: string;
  duration_minutes: number;
  therapist_client_id: string;
}

export function HomeView({
  activeClients,
  onSelectClient,
  onInviteClick,
  onRemoveDemoClients,
  onAddExampleClient,
  onOpenView,
}: HomeViewProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [removingDemo, setRemovingDemo] = useState(false);
  const { startBooking, bookingDialogs } = useBookSession(activeClients, onInviteClick);
  const hasDemoClients = activeClients.some((c) => c.is_demo);
  const defaultClientName = t('homeView.defaultClientName');

  const [todaySessions, setTodaySessions] = useState<SessionRow[]>([]);
  // Next booked sessions after today, listed when today itself is empty.
  const [upcomingSessions, setUpcomingSessions] = useState<SessionRow[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionsFailed, setSessionsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);

  // Today's sessions
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const dayStart = startOfDay(new Date());
        const dayEnd = endOfDay(new Date());
        const { data, error } = await (supabase as any)
          .from('therapist_client_video_sessions')
          .select('id, scheduled_for, duration_minutes, therapist_client_id')
          .eq('status', 'scheduled')
          .gte('scheduled_for', dayStart.toISOString())
          .order('scheduled_for');
        if (error) throw error;
        if (cancelled) return;
        setSessionsFailed(false);
        const rows = ((data as SessionRow[]) || []);
        setTodaySessions(rows.filter((r) => new Date(r.scheduled_for) <= dayEnd));
        setUpcomingSessions(rows.filter((r) => new Date(r.scheduled_for) > dayEnd));
      } catch (err) {
        console.error('HomeView today sessions fetch failed', err);
        if (!cancelled) setSessionsFailed(true);
      } finally {
        if (!cancelled) setLoadingSessions(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user, attempt]);

  // Pending connection requests waiting on this therapist
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = async () => {
      const { count } = await supabase
        .from('client_requests')
        .select('id', { count: 'exact', head: true })
        .eq('therapist_user_id', user.id)
        .eq('status', 'pending');
      if (!cancelled) setPendingRequests(count ?? 0);
    };
    load();
    const channel = supabase
      .channel(`home-requests-${user.id}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_requests', filter: `therapist_user_id=eq.${user.id}` }, load)
      .subscribe();
    return () => { cancelled = true; supabase.removeChannel(channel); };
  }, [user]);


  // 60s ticker so 'in N min' on session cards counts down live
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Workspace returns to the person last opened (or the first person);
  // with nobody connected yet it opens Clients so they can add someone.
  const openWorkspace = () => {
    const pick = pickWorkspaceClient(activeClients, lastWorkspaceClient(user?.id));
    if (pick) onSelectClient(pick);
    else onOpenView?.('clients');
  };
  const unreadTotal = activeClients.reduce((n, c) => n + (c.unreadMessages ?? 0), 0);
  // The whole name as the therapist saved it, title included, so a title is never shown on its own.
  const greetingName = therapistFullName(profile as any, '');
  const hour = now.getHours();
  const greeting = hour < 12 ? t('therapistLayout.goodMorning', 'Good morning') : hour < 18 ? t('therapistLayout.goodAfternoon', 'Good afternoon') : t('therapistLayout.goodEvening', 'Good evening');
  const nextUpcoming = upcomingSessions[0] ?? null;
  const nextUpcomingClient = nextUpcoming ? activeClients.find((cl) => cl.therapistClientId === nextUpcoming.therapist_client_id) : null;
  const glass = 'relative flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2 text-center text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

  return (
    <div className="px-5 md:px-8 lg:px-10 pb-8 md:py-6 max-w-[1400px] mx-auto space-y-8 md:space-y-10">
      {/* Photo greeting with the three places a therapist goes most. */}
      <section aria-labelledby="therapist-greeting" className="relative isolate -mx-5 overflow-hidden text-white md:mx-0 md:rounded-[28px]">
        <img src={homePhoto} alt="" width={768} height={864} className="absolute inset-0 -z-10 h-full w-full object-cover md:object-[50%_60%]" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.2)_35%,rgba(10,30,22,.9))]" />
        <div className="flex min-h-[230px] flex-col px-5 pb-5 pt-4 md:min-h-[320px] md:px-7 md:pb-6">
          <div className="flex justify-end">
            <Link
              to="/dashboard?as=client"
              onClick={() => { try { sessionStorage.setItem('therapist_preview_client', '1'); } catch { /* optional */ } }}
              className="rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur-sm hover:bg-white/25"
            >
              {t('homeView.clientView', 'Client view')}
            </Link>
          </div>
          <div className="mt-auto">
            <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/85">{format(now, 'EEEE d MMMM')}</p>
            <h1 id="therapist-greeting" className="mt-1.5 font-display text-[32px] leading-[1.08] tracking-tight md:text-[40px]">
              {greeting}{greetingName ? <>, <span className="italic font-light">{greetingName.replace(/\.$/, '')}.</span></> : null}
            </h1>
            <button type="button" onClick={startBooking} className="mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-semibold text-forest hover:bg-white/90 md:hidden">
              <CalendarPlus className="h-[18px] w-[18px]" aria-hidden="true" />{t('homeView.bookSession', 'Book a session')}
            </button>
            <div className="mt-4 hidden max-w-xl grid-cols-3 gap-2 md:grid">
              <button type="button" onClick={openWorkspace} className={`${glass} bg-white text-forest hover:bg-white/90`}>
                <Briefcase className="h-[18px] w-[18px]" aria-hidden="true" />{t('homeView.quick.workspace', 'Workspace')}
              </button>
              <button type="button" onClick={() => onOpenView?.('messages')} className={`${glass} border border-white/40 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25`}>
                {unreadTotal > 0 && (
                  <span className="absolute right-2.5 top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-secondary px-1 text-[11px] text-white">
                    {unreadTotal}<span className="sr-only"> {t('homeView.unreadSr', 'unread')}</span>
                  </span>
                )}
                <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />{t('homeView.quick.messages', 'Messages')}
              </button>
              <button type="button" onClick={startBooking} className={`${glass} border border-white/40 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25`}>
                <CalendarPlus className="h-[18px] w-[18px]" aria-hidden="true" />{t('homeView.quick.book', 'Book')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <WaitingRequestsNudge />

      <CredentialReverificationBanner />

      {/* Today's sessions */}
      <section aria-labelledby="todays-sessions">
          <h2 id="todays-sessions" className="mb-3 font-display text-[23px] leading-tight text-foreground">
            {t('homeView.todayWord', "Today's")} <span className="italic font-light text-[#4b7a63]">{t('homeView.sessionsWord', 'sessions')}</span>
          </h2>
        {loadingSessions ? (
          <Skeleton className="rounded-[20px] h-36" />
        ) : sessionsFailed ? (
          <LoadFailed onRetry={() => setAttempt((n) => n + 1)} />
        ) : todaySessions.length === 0 ? (
          <div className="rounded-[20px] border border-card-border bg-card px-5 py-4">
            <p className="text-[15px] font-semibold text-foreground">{t('homeView.nothingToday', 'Nothing booked today')}</p>
            {nextUpcoming && (
              <p className="mt-1 text-[13.5px] text-muted-foreground">
                {t('homeView.nextSessionLine', 'Next: {{when}} with {{name}}', { when: format(parseISO(nextUpcoming.scheduled_for), 'EEEE d MMM · HH:mm'), name: nextUpcomingClient?.profile.nickname || defaultClientName })}
              </p>
            )}
          </div>
        ) : (
          <>
          <div className="space-y-2.5 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            {todaySessions.map((s) => {
              const c = activeClients.find((cl) => cl.therapistClientId === s.therapist_client_id);
              const name = c?.profile.nickname || defaultClientName;
              const minsUntil = differenceInMinutes(parseISO(s.scheduled_for), now);
              return (
                <div key={s.id} className="rounded-[20px] border border-card-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary" aria-hidden="true">
                      {(name[0] || 'C').toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold text-foreground">{name}</p>
                      <p className="text-sm text-muted-foreground">{say('Video')} · {say('{{minutes}} min', { minutes: s.duration_minutes })}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[17px] font-semibold text-forest">{format(parseISO(s.scheduled_for), 'HH:mm')}</p>
                      {minsUntil >= 0 && minsUntil <= 60 && (
                        <p className="text-[11.5px] font-semibold text-secondary">{minsUntil === 0 ? t('homeView.startingNow') : t('homeView.inMinutes', { count: minsUntil })}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => c && navigate(clientPagePath(c.client_user_id, 'brief'))}
                      disabled={!c}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-forest text-[14px] font-semibold text-forest-foreground hover:bg-forest/90 disabled:opacity-50"
                    >
                      {t('homeView.readBrief', 'Read the brief')}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/session/${s.id}`)}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-card-border text-[14px] font-semibold text-foreground hover:bg-muted/40"
                    >
                      {t('homeView.joinVideo', 'Join video')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          </>
        )}
      </section>

      <ClientTriageList clients={activeClients} onSelectClient={onSelectClient} />

      <SetupChecklist activeClientCount={activeClients.filter((c) => !c.is_demo).length} onInviteClick={onInviteClick} />

      {onAddExampleClient && activeClients.length === 0 && (
        <details className="group rounded-[20px] border border-card-border bg-card">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 [&::-webkit-details-marker]:hidden">
            <span className="text-[15px] font-semibold text-foreground">{t('homeView.exampleTitle', 'Practise with an example client')}</span>
            <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5">
            <p className="text-sm text-muted-foreground">{t('homeView.exampleHint', 'See invites, your list and a client page. No email is sent.')}</p>
            <button type="button" onClick={onAddExampleClient} className="mt-3 min-h-11 w-full rounded-full border border-border px-5 text-sm font-semibold text-primary hover:bg-muted">{t('homeView.addExample', 'Add example client')}</button>
          </div>
        </details>
      )}

      {hasDemoClients && onRemoveDemoClients && (
        <div className="flex items-center justify-between gap-3 rounded-[18px] border border-border bg-muted/40 px-4 py-3">
          <span className="text-sm text-muted-foreground">
            {t('homeView.demoBanner')}
          </span>
          <button
            type="button"
            disabled={removingDemo}
            onClick={async () => {
              setRemovingDemo(true);
              try {
                await onRemoveDemoClients();
              } finally {
                setRemovingDemo(false);
              }
            }}
            className="text-xs font-medium text-primary underline-offset-4 hover:underline shrink-0 disabled:opacity-50"
          >
            {removingDemo ? t('homeView.removingDemoClients') : t('homeView.removeDemoClients')}
          </button>
        </div>
      )}

      {bookingDialogs}
    </div>
  );
}
