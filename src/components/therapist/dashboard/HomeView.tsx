import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { parseISO, startOfDay, endOfDay, subDays, differenceInMinutes } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Video, FileText, ChevronRight, MessageCircle, Check, ChevronsUpDown } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import type { Client, Assignment } from '../types';
import { CredentialReverificationBanner } from '../CredentialReverificationBanner';
import { useTriageItems } from '../ClientTriageList';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { SetupChecklist } from './SetupChecklist';

interface HomeViewProps {
  activeClients: Client[];
  assignments: Assignment[];
  sessionsThisWeek: number;
  onSelectClient: (client: Client) => void;
  onInviteClick: () => void;
  onJumpToInsights?: () => void;
  onOpenWorkspace?: () => void;
  onRemoveDemoClients?: () => void | Promise<void>;
  onChat?: (info: { therapistClientId: string; name: string }) => void;
  /** Opens a client's page inside the console, optionally on a given section. */
  onOpenClient?: (clientUserId: string, tab?: 'prep' | 'clinical' | 'plan' | 'messages') => void;
  onOpenRequests?: () => void;
  onOpenSessions?: () => void;
  onOpenTasks?: () => void;
}

interface SessionRow {
  id: string;
  scheduled_for: string;
  duration_minutes: number;
  therapist_client_id: string;
}

interface AgendaRow { id: string; text: string; therapist_client_id: string }

const card = 'rounded-[20px] border border-card-border bg-card';
const cardTitle = 'font-display text-[22px] leading-tight text-foreground';

export function HomeView({
  activeClients,
  assignments,
  sessionsThisWeek,
  onSelectClient,
  onInviteClick,
  onRemoveDemoClients,
  onChat,
  onOpenClient,
  onOpenRequests,
  onOpenSessions,
  onOpenTasks,
}: HomeViewProps) {
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [removingDemo, setRemovingDemo] = useState(false);
  const hasDemoClients = activeClients.some((c) => c.is_demo);
  const defaultClientName = t('homeView.defaultClientName');

  const [todaySessions, setTodaySessions] = useState<SessionRow[]>([]);
  // Next booked sessions after today, listed when today itself is empty.
  const [upcomingSessions, setUpcomingSessions] = useState<SessionRow[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [checkInsWeek, setCheckInsWeek] = useState(0);
  const [agenda, setAgenda] = useState<AgendaRow[]>([]);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [moodAvg, setMoodAvg] = useState<{ current: number | null; prev: number | null }>({ current: null, prev: null });
  // Tracks the check-ins/mood aggregate fetch below, independently of
  // loadingSessions, so the stat tiles can show a skeleton for exactly as
  // long as the values they display are still in flight.
  const [loadingStats, setLoadingStats] = useState(true);

  // Quick note state
  const [noteClientId, setNoteClientId] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  // Searchable client picker for the quick note — a plain <select> doesn't
  // scale once a therapist's caseload grows, so this is a combobox (Popover
  // + Command, the same primitives shadcn's own combobox recipe pairs) built
  // from this codebase's existing, otherwise-unused Command component.
  const [noteClientPickerOpen, setNoteClientPickerOpen] = useState(false);

  // Today's sessions
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const dayStart = startOfDay(new Date());
        const dayEnd = endOfDay(new Date());
        const { data } = await (supabase as any)
          .from('therapist_client_video_sessions')
          .select('id, scheduled_for, duration_minutes, therapist_client_id')
          .eq('status', 'scheduled')
          .gte('scheduled_for', dayStart.toISOString())
          .order('scheduled_for');
        if (cancelled) return;
        const rows = ((data as SessionRow[]) || []);
        setTodaySessions(rows.filter((r) => new Date(r.scheduled_for) <= dayEnd));
        setUpcomingSessions(rows.filter((r) => new Date(r.scheduled_for) > dayEnd));
      } catch (err) {
        console.error('HomeView today sessions fetch failed', err);
      } finally {
        if (!cancelled) setLoadingSessions(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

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


  // Aggregate check ins today + mood-week-over-week
  useEffect(() => {
    if (!user || activeClients.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no clients to aggregate for, so there's nothing pending; clears the initial skeleton instead of leaving it on forever
      setLoadingStats(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const internalIds = activeClients.filter(c => !c.is_external && c.client_user_id).map(c => c.client_user_id!);
      if (internalIds.length === 0) {
        if (!cancelled) setLoadingStats(false);
        return;
      }

      const sevenAgo = subDays(new Date(), 7);
      const fourteenAgo = subDays(new Date(), 14);

      const results = await Promise.all(
        internalIds.slice(0, 30).map((cid) =>
          supabase.rpc('get_client_checkins_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: cid,
            p_limit: 14,
          }).then(r => ({ data: (r.data as any[]) || [] }))
        )
      );
      if (cancelled) return;

      const moodsCurrent: number[] = [];
      const moodsPrev: number[] = [];

      results.forEach(({ data }) => {
        data.forEach((ci) => {
          const created = new Date(ci.created_at);
          if (created >= sevenAgo) moodsCurrent.push(ci.mood_int);
          else if (created >= fourteenAgo) moodsPrev.push(ci.mood_int);
        });
      });

      const avg = (arr: number[]) => arr.length ? +(arr.reduce((s, n) => s + n, 0) / arr.length).toFixed(1) : null;
      setCheckInsWeek(moodsCurrent.length);
      setMoodAvg({ current: avg(moodsCurrent), prev: avg(moodsPrev) });
      setLoadingStats(false);
    })();
    return () => { cancelled = true; };
  }, [user, activeClients]);

  // The narrower risk-flag/mood-down "needs attention" memo that used to live
  // here is superseded by ClientTriageList below, which covers that same
  // signal plus "no check-in in 7+ days", "never checked in" and low
  // engagement — a strict superset, so it's rendered in this section's place
  // instead of keeping two overlapping widgets.

  const internalClients = useMemo(
    () => activeClients.filter((c) => !c.is_external && c.client_user_id),
    [activeClients]
  );

  const selectedNoteClient = useMemo(
    () => internalClients.find((c) => c.client_user_id === noteClientId) || null,
    [internalClients, noteClientId]
  );

  // 60s ticker so "in 42 minutes" and the join window stay live.
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const clientFor = (s: SessionRow) => activeClients.find((cl) => cl.therapistClientId === s.therapist_client_id);
  const nameOf = (c?: Client) => c?.profile.nickname || defaultClientName;

  // The session to prepare for: the first one today that hasn't finished,
  // otherwise the next booked one.
  const nextSession = useMemo(() => {
    const live = todaySessions.find((s) => !videoJoinState(s.scheduled_for, s.duration_minutes, now, 'scheduled').ended);
    return live ?? upcomingSessions[0] ?? null;
  }, [todaySessions, upcomingSessions, now]);
  const nextClient = nextSession ? clientFor(nextSession) : undefined;

  // Topics either person added for the next session.
  useEffect(() => {
    const tcId = nextSession?.therapist_client_id;
    if (!tcId) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await (supabase as any)
          .from('session_agenda_items')
          .select('id, text, therapist_client_id')
          .eq('therapist_client_id', tcId)
          .eq('discussed', false)
          .order('created_at')
          .limit(5);
        if (!cancelled) setAgenda((data as AgendaRow[]) || []);
      } catch {
        if (!cancelled) setAgenda([]);
      }
    })();
    return () => { cancelled = true; };
  }, [nextSession?.therapist_client_id]);

  const weekAgo = useMemo(() => subDays(now, 7), [now]);
  const recentDone = useMemo(
    () => assignments
      .filter((a) => a.status === 'completed' && a.completed_at && new Date(a.completed_at) >= weekAgo && !a.suggestion_type)
      .sort((a, b) => (b.completed_at || '').localeCompare(a.completed_at || '')),
    [assignments, weekAgo]
  );
  const setThisWeek = useMemo(
    () => assignments.filter((a) => !a.suggestion_type && new Date(a.created_at) >= weekAgo),
    [assignments, weekAgo]
  );
  const doneThisWeek = setThisWeek.filter((a) => a.status === 'completed').length;

  const triage = useTriageItems(activeClients);

  type Need = { id: string; tone: 'urgent' | 'good' | 'quiet'; title: string; detail: string; action: string; onAction: () => void; chat?: Client };
  const needs: Need[] = [];
  if (pendingRequests > 0) {
    needs.push({
      id: 'requests',
      tone: 'urgent',
      title: t('homeView.needs.requests', { count: pendingRequests, defaultValue: pendingRequests === 1 ? '1 new request' : '{{count}} new requests' }),
      detail: t('homeView.needs.requestsDetail', 'Read their intake before you accept.'),
      action: t('homeView.needs.review', 'Review'),
      onAction: () => onOpenRequests?.(),
    });
  }
  triage.slice(0, 4).forEach((item) => {
    const c = item.client;
    needs.push({
      id: `triage-${c.id}`,
      tone: item.severity === 'critical' || c.moodTrend === 'down' ? 'urgent' : 'quiet',
      title: nameOf(c),
      detail: item.reason,
      action: t('homeView.needs.open', 'Open'),
      onAction: () => (onOpenClient ? onOpenClient(c.client_user_id, 'prep') : onSelectClient(c)),
      chat: c,
    });
  });
  activeClients.filter((c) => (c.unreadMessages ?? 0) > 0).slice(0, 3).forEach((c) => {
    needs.push({
      id: `msg-${c.id}`,
      tone: 'good',
      title: t('homeView.needs.message', { name: nameOf(c), defaultValue: '{{name}} sent a message' }),
      detail: t('homeView.unreadMessages', { count: c.unreadMessages }),
      action: t('homeView.reply'),
      onAction: () => (onChat && c.therapistClientId ? onChat({ therapistClientId: c.therapistClientId, name: nameOf(c) }) : onSelectClient(c)),
    });
  });
  recentDone.slice(0, 3).forEach((a) => {
    needs.push({
      id: `done-${a.id}`,
      tone: 'good',
      title: t('homeView.needs.finished', { name: a.client?.nickname || activeClients.find((c) => c.client_user_id === a.client_id)?.profile.nickname || defaultClientName, defaultValue: '{{name}} finished a practice' }),
      detail: a.title,
      action: t('homeView.needs.review', 'Review'),
      onAction: () => onOpenClient?.(a.client_id, 'plan'),
    });
  });

  const toneDot = (tone: Need['tone']) => tone === 'urgent' ? 'bg-secondary' : tone === 'good' ? 'bg-primary' : 'bg-muted-foreground/60';

  const minutesUntil = nextSession ? differenceInMinutes(parseISO(nextSession.scheduled_for), now) : null;
  const nextJoin = nextSession ? videoJoinState(nextSession.scheduled_for, nextSession.duration_minutes, now, 'scheduled') : null;
  const nextIsToday = !!nextSession && todaySessions.includes(nextSession);
  const whenLabel = !nextSession ? ''
    : minutesUntil != null && minutesUntil <= 0 ? t('homeView.startingNow')
    : minutesUntil != null && minutesUntil < 120 ? t('homeView.inMinutes', { count: minutesUntil })
    : nextIsToday ? t('homeView.laterToday', 'Later today')
    : format(parseISO(nextSession.scheduled_for), 'EEEE d MMMM');
  const timeRange = nextSession
    ? `${format(parseISO(nextSession.scheduled_for), 'h:mm a')} to ${format(new Date(parseISO(nextSession.scheduled_for).getTime() + nextSession.duration_minutes * 60_000), 'h:mm a')}`
    : '';

  const facts: { label: string; text: string; warm?: boolean }[] = [];
  if (nextClient) {
    if (nextClient.hasRiskFlag) {
      facts.push({ label: t('homeView.facts.safety', 'Safety flag'), text: t('homeView.prepSafety'), warm: true });
    }
    if (nextClient.lastCheckIn) {
      const m = nextClient.lastCheckIn.mood_int;
      facts.push({
        label: nextClient.moodTrend === 'down' ? t('homeView.facts.moodDipped', 'Mood dipped') : nextClient.moodTrend === 'up' ? t('homeView.facts.moodLifting', 'Mood lifting') : t('homeView.facts.mood', 'Latest mood'),
        text: t('homeView.facts.moodText', { mood: m, when: format(parseISO(nextClient.lastCheckIn.created_at), 'EEEE'), defaultValue: '{{mood}} out of 10 on {{when}}.' }),
        warm: nextClient.moodTrend === 'down' || m <= 3,
      });
    } else if (!nextClient.is_external) {
      facts.push({ label: t('homeView.facts.checkIns', 'Check-ins'), text: t('homeView.facts.noCheckIns', 'None shared since you connected.') });
    }
    const theirs = assignments.filter((a) => a.client_id === nextClient.client_user_id && !a.suggestion_type);
    const lastDone = theirs.find((a) => a.status === 'completed');
    const open = theirs.filter((a) => a.status === 'pending' || a.status === 'in_progress').length;
    if (lastDone) {
      facts.push({ label: t('homeView.facts.practiceDone', 'Practice done'), text: lastDone.title });
    } else if (open > 0) {
      facts.push({ label: t('homeView.facts.practiceOpen', 'Practice set'), text: t('homeView.facts.openCount', { count: open, defaultValue: open === 1 ? '1 not started yet.' : '{{count}} not started yet.' }) });
    }
    if (agenda.length > 0 && agenda[0].therapist_client_id === nextSession?.therapist_client_id) {
      facts.push({ label: t('homeView.facts.topics', 'To talk about'), text: agenda.length > 1 ? `${agenda[0].text} (+${agenda.length - 1})` : agenda[0].text });
    }
  }

  const tomorrow = upcomingSessions.filter((s) => {
    const d = parseISO(s.scheduled_for);
    const tm = startOfDay(new Date(now.getTime() + 86_400_000));
    return d >= tm && d <= endOfDay(tm);
  });

  const moodDelta = (moodAvg.current != null && moodAvg.prev != null) ? +(moodAvg.current - moodAvg.prev).toFixed(1) : null;

  const openBrief = (c?: Client) => {
    if (c) navigate(`/therapist/client/${encodeURIComponent(c.client_user_id)}?tab=before-session`);
  };

  const saveQuickNote = async () => {
    const trimmed = noteText.trim().slice(0, 500);
    if (!trimmed || !user || !noteClientId) return;
    setNoteSaving(true);
    try {
      const { error } = await (supabase as any).from('therapist_quick_notes').insert({
        therapist_id: user.id,
        client_id: noteClientId,
        note_type: 'observation',
        session_date: format(new Date(), 'yyyy-MM-dd'),
        note_content: trimmed,
      });
      if (error) throw error;
      setNoteSaved(true);
      setNoteText('');
      setTimeout(() => setNoteSaved(false), 2000);
    } catch (e: any) {
      toast({
        title: t('homeView.saveNoteFailedTitle'),
        description: e?.message || t('homeView.pleaseTryAgain'),
        variant: 'destructive',
      });
    } finally {
      setNoteSaving(false);
    }
  };


  return (
    <div className="px-5 md:px-8 lg:px-10 pt-2 pb-6 max-w-[1400px] mx-auto space-y-6">
      <CredentialReverificationBanner />

      <SetupChecklist activeClientCount={activeClients.filter((c) => !c.is_demo).length} onInviteClick={onInviteClick} />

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

      <p className="text-[15px] text-muted-foreground">
        {t('homeView.sessionsTodayCount', { count: todaySessions.length })} · {t('homeView.needsCount', { count: needs.length, defaultValue: needs.length === 1 ? '1 thing needs you' : '{{count}} things need you' })}
      </p>

      {/* Phones read top to bottom: next session, what needs you, schedule, week, note. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <div className="contents lg:flex lg:flex-col lg:gap-6 lg:min-w-0">
          {/* Next session: who, when, three plain facts, then brief or join. */}
          <div className="order-1 lg:order-none">
          {loadingSessions ? (
            <Skeleton className="h-[280px] rounded-[24px]" />
          ) : nextSession ? (
            <section aria-labelledby="home-next" className="rounded-[24px] bg-forest p-6 text-cream sm:p-7">
              <div className="flex items-center gap-4">
                <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl bg-cream/15 text-xl font-semibold" aria-hidden="true">
                  {(nameOf(nextClient)[0] || 'C').toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id="home-next" className="text-[14px] font-medium text-cream/80">
                    {t('homeView.nextSession', 'Next session')} · {whenLabel}
                  </h2>
                  <p className="font-display text-[24px] leading-tight sm:text-[28px]">
                    {nameOf(nextClient)}, {timeRange}
                  </p>
                </div>
              </div>
              {facts.length > 0 && (
                <ul className="mt-4 grid sm:mt-5 sm:grid-cols-3 sm:gap-3">
                  {facts.slice(0, 3).map((f) => (
                    <li key={f.label} className="border-t border-cream/15 py-2.5 text-[14px] leading-snug sm:rounded-2xl sm:border-0 sm:bg-cream/10 sm:p-4">
                      <span className={`mb-1 block text-[13px] font-semibold ${f.warm ? 'text-[#F2C9A8]' : 'text-cream/80'}`}>{f.label}</span>
                      {f.text}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 grid grid-cols-2 items-center gap-2.5 sm:mt-5 sm:flex sm:flex-wrap sm:gap-3">
                <button
                  type="button"
                  onClick={() => openBrief(nextClient)}
                  disabled={!nextClient}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-cream px-5 text-[15px] font-semibold text-forest transition-colors hover:bg-cream/90 disabled:opacity-60"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {t('homeView.readFullBrief', 'Read the full brief')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/session/${nextSession.id}`)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-cream/40 px-5 text-[15px] font-medium text-cream transition-colors hover:bg-cream/10"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  {t('homeView.joinVideo', 'Join video')}
                </button>
                {nextJoin && !nextJoin.canJoin && !nextJoin.ended && (
                  <span className="col-span-2 text-[13px] text-cream/80">{t('homeView.joinOpens', 'The join button opens 10 minutes before the start.')}</span>
                )}
              </div>
            </section>
          ) : (
            <section className={`${card} p-6`}>
              <h2 className={cardTitle}>{t('homeView.noSessionsTitle', 'No sessions booked')}</h2>
              <p className="mt-2 text-[15px] text-muted-foreground">{t('homeView.noSessionsBody', 'Offer times on your profile and clients can book them, or book one from a client page.')}</p>
              {onOpenSessions && (
                <button type="button" onClick={onOpenSessions} className="mt-4 inline-flex h-11 items-center rounded-xl border border-border px-4 text-[14px] font-semibold text-foreground hover:bg-muted">
                  {t('homeView.openSessions', 'Open Sessions')}
                </button>
              )}
            </section>
          )}
          </div>

          {/* Today's schedule, time first. */}
          {!loadingSessions && (todaySessions.length > 0 || tomorrow.length > 0) && (
            <section aria-labelledby="home-schedule" className={`${card} order-3 px-5 py-5 sm:px-6 lg:order-none`}>
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <h2 id="home-schedule" className={cardTitle}>{t('homeView.todaysSchedule', "Today's schedule")}</h2>
                {onOpenSessions && (
                  <button type="button" onClick={onOpenSessions} className="text-[14px] font-semibold text-primary hover:underline">
                    {t('homeView.openSessions', 'Open Sessions')}
                  </button>
                )}
              </div>
              <ul>
                {todaySessions.map((s) => {
                  const c = clientFor(s);
                  const st = videoJoinState(s.scheduled_for, s.duration_minutes, now, 'scheduled');
                  const isNext = s === nextSession;
                  return (
                    <li key={s.id} className="grid grid-cols-[minmax(64px,auto)_minmax(0,1fr)_auto] items-center gap-3 sm:gap-4 border-b border-border/60 py-3.5 last:border-b-0">
                      <span className={`whitespace-nowrap text-[16px] font-semibold tabular-nums sm:text-[17px] ${isNext ? 'text-forest' : 'text-foreground'}`}>{format(parseISO(s.scheduled_for), 'h:mm a')}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold text-foreground">{nameOf(c)}</span>
                        <span className="block text-[14px] text-muted-foreground">
                          {st.ended ? t('homeView.finished', 'Video · finished') : isNext ? t('homeView.nextUp', 'Video · next up') : t('homeView.video', 'Video')}
                        </span>
                      </span>
                      {st.ended && c ? (
                        <button type="button" onClick={() => onOpenClient?.(c.client_user_id, 'clinical')} className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-[14px] font-semibold text-foreground hover:bg-muted">
                          {t('homeView.writeNotes', 'Write notes')}
                        </button>
                      ) : c ? (
                        <button type="button" onClick={() => openBrief(c)} className="inline-flex h-10 items-center gap-1 rounded-xl bg-sage-pale px-3 text-[13px] font-semibold text-forest hover:bg-sage-pale/80">
                          {t('homeView.readBrief', 'Read the brief')}
                        </button>
                      ) : <span />}
                    </li>
                  );
                })}
                {tomorrow.length > 0 && (
                  <li className="grid grid-cols-[minmax(64px,auto)_minmax(0,1fr)] items-center gap-3 pt-3.5 sm:gap-4">
                    <span className="text-[15px] font-semibold text-muted-foreground">{t('homeView.tomorrow', 'Tomorrow')}</span>
                    <span className="text-[14px] text-muted-foreground">
                      {tomorrow.map((s) => `${nameOf(clientFor(s))} at ${format(parseISO(s.scheduled_for), 'h:mm a')}`).join(', ')}
                    </span>
                  </li>
                )}
              </ul>
            </section>
          )}
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6 lg:min-w-0">
          {/* One list of everything waiting on the therapist. */}
          <section aria-labelledby="home-needs" className={`${card} order-2 px-5 py-5 sm:px-6 lg:order-none`}>
            <h2 id="home-needs" className={cardTitle}>{t('homeView.needsYou', 'Needs you')}</h2>
            {needs.length === 0 ? (
              <p className="mt-3 text-[15px] text-muted-foreground">{t('homeView.needsNothing', 'Nothing is waiting on you. Clients who need a look will show here.')}</p>
            ) : (
              <ul className="mt-1">
                {needs.slice(0, 7).map((n) => (
                  <li key={n.id} className="flex items-center gap-3 border-b border-border/60 py-3.5 last:border-b-0">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${toneDot(n.tone)}`} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-foreground">{n.title}</span>
                      <span className="block text-[14px] leading-snug text-muted-foreground">{n.detail}</span>
                    </span>
                    {n.chat && onChat && (
                      <button
                        type="button"
                        onClick={() => onChat({ therapistClientId: n.chat!.therapistClientId || n.chat!.id, name: nameOf(n.chat) })}
                        aria-label={t('clientTriageList.chatAria', { name: nameOf(n.chat) })}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={n.onAction}
                      className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-border px-3.5 text-[14px] font-semibold text-foreground hover:bg-muted"
                    >
                      {n.action}
                      <ChevronRight className="h-4 w-4 sm:hidden" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="home-week" className={`${card} order-4 px-5 py-5 sm:px-6 lg:order-none`}>
            <h2 id="home-week" className={cardTitle}>{t('homeView.thisWeek', 'This week')}</h2>
            {loadingStats ? (
              <Skeleton className="mt-4 h-16 rounded-xl" />
            ) : (
              <dl className="mt-4 grid grid-cols-3 gap-4">
                <div>
                  <dd className="font-display text-[30px] leading-none tabular-nums text-foreground">{sessionsThisWeek}</dd>
                  <dt className="mt-1.5 text-[14px] text-muted-foreground">{t('homeView.week.sessions', 'sessions booked')}</dt>
                </div>
                <div>
                  <dd className="font-display text-[30px] leading-none tabular-nums text-foreground">
                    {setThisWeek.length > 0 ? t('homeView.week.ofCount', { done: doneThisWeek, total: setThisWeek.length, defaultValue: '{{done}} of {{total}}' }) : '0'}
                  </dd>
                  <dt className="mt-1.5 text-[14px] text-muted-foreground">
                    {onOpenTasks ? (
                      <button type="button" onClick={onOpenTasks} className="text-left hover:text-foreground hover:underline">{t('homeView.week.practices', 'practices done')}</button>
                    ) : t('homeView.week.practices', 'practices done')}
                  </dt>
                </div>
                <div>
                  <dd className="font-display text-[30px] leading-none tabular-nums text-foreground">{checkInsWeek}</dd>
                  <dt className="mt-1.5 text-[14px] text-muted-foreground">{t('homeView.week.checkIns', 'check-ins shared')}</dt>
                </div>
              </dl>
            )}
            {moodAvg.current != null && (
              <p className="mt-4 border-t border-border/60 pt-3 text-[14px] text-muted-foreground">
                {moodDelta == null || Math.abs(moodDelta) <= 0.1
                  ? t('homeView.week.moodSteady', { avg: moodAvg.current, defaultValue: 'Average mood {{avg}} out of 10, about the same as last week.' })
                  : moodDelta > 0
                    ? t('homeView.week.moodUp', { avg: moodAvg.current, delta: Math.abs(moodDelta), defaultValue: 'Average mood {{avg}} out of 10, up {{delta}} on last week.' })
                    : t('homeView.week.moodDown', { avg: moodAvg.current, delta: Math.abs(moodDelta), defaultValue: 'Average mood {{avg}} out of 10, down {{delta}} on last week.' })}
              </p>
            )}
          </section>

          {/* Quick note */}
          <section aria-labelledby="home-quick-note" className={`${card} order-5 px-5 py-5 sm:px-6 lg:order-none`}>
            <h2 id="home-quick-note" className={`${cardTitle} mb-3`}>{t('homeView.quickNote')}</h2>

            {internalClients.length === 0 ? (
              <div className="text-sm text-muted-foreground py-2">
                <button onClick={onInviteClick} className="text-primary font-medium underline-offset-4 hover:underline">
                  {t('homeView.addAClient')}
                </button>{t('homeView.toStartWritingObservations')}
              </div>
            ) : (
              <div className="space-y-3">
                <Popover open={noteClientPickerOpen} onOpenChange={setNoteClientPickerOpen}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      role="combobox"
                      aria-expanded={noteClientPickerOpen}
                      aria-label={t('homeView.selectClientAria')}
                      className="w-full flex items-center justify-between gap-2 text-sm rounded-xl border border-card-border bg-[hsl(var(--surface-warm))] px-3 py-2.5 focus:outline-none focus:border-primary transition-colors"
                    >
                      <span className={cn('truncate', !selectedNoteClient && 'text-muted-foreground')}>
                        {selectedNoteClient ? (selectedNoteClient.profile.nickname || defaultClientName) : t('homeView.selectClientPlaceholder')}
                      </span>
                      <ChevronsUpDown className="h-4 w-4 opacity-50 shrink-0" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[var(--radix-popover-trigger-width)] p-0"
                    align="start"
                    aria-label={t('homeView.selectClientAria')}
                  >
                    <Command>
                      <CommandInput placeholder={t('homeView.searchClientsPlaceholder')} />
                      <CommandList>
                        <CommandEmpty>{t('homeView.noClientsFound')}</CommandEmpty>
                        <CommandGroup>
                          {internalClients.map((c) => (
                            <CommandItem
                              key={c.id}
                              value={c.profile.nickname || defaultClientName}
                              onSelect={() => {
                                setNoteClientId(c.client_user_id!);
                                setNoteClientPickerOpen(false);
                              }}
                            >
                              <Check className={cn('mr-2 h-4 w-4', noteClientId === c.client_user_id ? 'opacity-100' : 'opacity-0')} />
                              {c.profile.nickname || defaultClientName}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>

                <Textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={t('homeView.notePlaceholder')}
                  rows={3}
                  maxLength={500}
                  className="text-sm resize-none bg-[hsl(var(--surface-warm))] border"
                />

                <div className="flex justify-end">
                  <button
                    onClick={saveQuickNote}
                    disabled={!noteText.trim() || !noteClientId || noteSaving}
                    className="px-4 h-9 rounded-full bg-foreground text-background text-xs font-medium hover:bg-foreground/90 transition-colors disabled:opacity-50"
                  >
                    {noteSaved ? t('homeView.saved') : noteSaving ? t('homeView.saving') : t('homeView.saveNote')}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
