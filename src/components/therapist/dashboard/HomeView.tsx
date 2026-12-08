import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { parseISO, startOfDay, endOfDay, subDays, differenceInMinutes } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Video, FileText, Clock, ClipboardEdit, ChevronRight, MessageCircle, Check, ChevronsUpDown } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import type { Client, Assignment } from '../types';
import { CredentialReverificationBanner } from '../CredentialReverificationBanner';
import { ClientTriageList } from '../ClientTriageList';
import { therapistFullName } from '@/lib/therapistName';
import { Link, useNavigate } from 'react-router-dom';
import { Inbox } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { NextVideoCallCard } from '@/components/communication/NextVideoCallCard';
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
}

interface SessionRow {
  id: string;
  scheduled_for: string;
  duration_minutes: number;
  therapist_client_id: string;
}

function moodChipColor(mood: number): string {
  if (mood <= 4) return 'bg-secondary/15 text-secondary';
  if (mood <= 6) return 'bg-[hsl(var(--gold))]/15 text-[hsl(var(--gold))]';
  return 'bg-primary/15 text-primary';
}

export function HomeView({
  activeClients,
  sessionsThisWeek,
  onSelectClient,
  onInviteClick,
  onJumpToInsights,
  onOpenWorkspace,
  onRemoveDemoClients,
  onChat,
}: HomeViewProps) {
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [removingDemo, setRemovingDemo] = useState(false);
  const hasDemoClients = activeClients.some((c) => c.is_demo);
  const defaultClientName = t('homeView.defaultClientName');

  const navigate = useNavigate();
  const [todaySessions, setTodaySessions] = useState<SessionRow[]>([]);
  // Next booked sessions after today, listed when today itself is empty.
  const [upcomingSessions, setUpcomingSessions] = useState<SessionRow[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [checkInsToday, setCheckInsToday] = useState(0);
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
          .order('scheduled_for')
          .limit(40);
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

      const todayStart = startOfDay(new Date());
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

      let todayCount = 0;
      const moodsCurrent: number[] = [];
      const moodsPrev: number[] = [];

      results.forEach(({ data }) => {
        data.forEach((ci) => {
          const created = new Date(ci.created_at);
          if (created >= todayStart) todayCount += 1;
          if (created >= sevenAgo) moodsCurrent.push(ci.mood_int);
          else if (created >= fourteenAgo) moodsPrev.push(ci.mood_int);
        });
      });

      const avg = (arr: number[]) => arr.length ? +(arr.reduce((s, n) => s + n, 0) / arr.length).toFixed(1) : null;
      setCheckInsToday(todayCount);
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

  // fetchData() already computes unreadMessages per client — it just never
  // reached the dashboard, so a therapist had no way to see they had
  // messages waiting without opening every client individually.
  const awaitingResponse = useMemo(
    () => activeClients.filter((c) => (c.unreadMessages ?? 0) > 0),
    [activeClients]
  );

  const internalClients = useMemo(
    () => activeClients.filter((c) => !c.is_external && c.client_user_id),
    [activeClients]
  );

  const selectedNoteClient = useMemo(
    () => internalClients.find((c) => c.client_user_id === noteClientId) || null,
    [internalClients, noteClientId]
  );

  const listedSessions = todaySessions.length > 0 ? todaySessions : upcomingSessions.slice(0, 3);

  const nextSessionTime = todaySessions[0]
    ? format(parseISO(todaySessions[0].scheduled_for), 'h:mm a')
    : null;

  // 60s ticker so the imminent banner counts down live
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Imminent session: next scheduled session within the next 15 minutes (and not already past)
  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- deps array is accurate (todaySessions, activeClients, now all used below); the compiler's static verifier just can't prove the for-loop-with-early-return is safe to compile, not a real dependency bug
  const imminent = useMemo(() => {
    for (const s of todaySessions) {
      const diff = differenceInMinutes(parseISO(s.scheduled_for), now);
      if (diff >= 0 && diff <= 15) {
        const c = activeClients.find((cl) => cl.therapistClientId === s.therapist_client_id);
        if (c) return { session: s, client: c, minutesUntil: diff };
      }
    }
    return null;
  }, [todaySessions, activeClients, now]);

  const moodDelta = (moodAvg.current != null && moodAvg.prev != null)
    ? +(moodAvg.current - moodAvg.prev).toFixed(1)
    : null;
  const moodTrendUp = moodDelta != null && moodDelta > 0.1;
  const moodTrendDown = moodDelta != null && moodDelta < -0.1;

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

  const stats = [
    {
      label: t('homeView.stats.activeClients'),
      value: activeClients.length,
      sub: t('homeView.stats.connectedToYou'),
    },
    {
      label: t('homeView.stats.sessionsToday'),
      value: todaySessions.length,
      sub: nextSessionTime ? t('homeView.stats.nextAt', { time: nextSessionTime }) : t('homeView.stats.noneScheduled'),
    },
    {
      label: t('homeView.stats.checkInsToday'),
      value: checkInsToday,
      sub: t('homeView.stats.acrossAllClients'),
    },
    {
      label: t('homeView.stats.avgClientMood'),
      value: moodAvg.current != null ? moodAvg.current : '—',
      sub: moodDelta == null
        ? t('homeView.stats.last7Days')
        : moodTrendUp
          ? t('homeView.stats.upFromLastWeek', { delta: Math.abs(moodDelta) })
          : moodTrendDown
            ? t('homeView.stats.downFromLastWeek', { delta: Math.abs(moodDelta) })
            : t('homeView.stats.stableVsLastWeek'),
    },
  ];

  // suppress unused-warning for prop reserved for future jump action
  void onJumpToInsights;
  void sessionsThisWeek;

  return (
    <div className="px-5 md:px-8 lg:px-10 py-6 max-w-[1400px] mx-auto space-y-6">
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

      {pendingRequests > 0 && (
        <Link
          to="/therapist?tab=requests"
          className="flex items-center justify-between gap-3 rounded-[18px] border border-primary/35 bg-primary/5 px-4 py-3.5 hover:bg-primary/10 transition-colors"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Inbox className="h-4 w-4" />
            </span>
            <span className="text-sm font-medium text-foreground">
              {t('homeView.requestWaiting', { count: pendingRequests })}
            </span>
          </span>
          <span className="text-sm text-primary font-medium shrink-0 inline-flex items-center gap-1">
            {t('homeView.viewRequest')}<ChevronRight className="h-4 w-4" />
          </span>
        </Link>
      )}
      {/* Quiet summary line; the greeting and title live in the console header. */}
      <p className="-mt-2 text-sm text-muted-foreground">
        {t('homeView.sessionsTodayCount', { count: todaySessions.length })} · {t('homeView.activeClientCount', { count: activeClients.length })}
      </p>

      {/* Stats: one compact row, number over a short label. Values depend on
          both the today's-sessions fetch and the check-ins/mood aggregate
          fetch below, so skeleton tiles cover the window where either is
          still in flight rather than briefly showing 0/— before the real
          numbers land. */}
      {(loadingSessions || loadingStats) ? (
        <div className="grid grid-cols-4 divide-x divide-card-border rounded-[18px] bg-card border border-card-border">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="px-2 py-3 text-center min-w-0 space-y-2">
              <Skeleton className="h-[22px] w-8 mx-auto" />
              <Skeleton className="h-[10px] w-12 mx-auto" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0 rounded-2xl border border-card-border/70 bg-card px-5 py-5">
              <p className="font-display text-[40px] leading-none text-foreground tabular-nums">
                {s.value}
              </p>
              <p className="mt-3 text-[14px] leading-tight text-muted-foreground">
                {s.label}
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground truncate" title={s.sub}>
                {s.sub}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Imminent session prep. auto-surfaces within 15 min of next session.
          Whether this banner shows at all depends on todaySessions, so a
          skeleton holds its place while that's still loading instead of the
          banner silently popping in afterwards. */}
      {loadingSessions ? (
        <Skeleton className="h-[84px] rounded-[20px]" />
      ) : imminent && (
        <section
          className="rounded-[20px] p-5 border flex items-center gap-4"
          style={{ background: 'linear-gradient(135deg, #fff8e6 0%, #f0ece0 100%)', borderColor: 'hsl(var(--gold) / 0.35)' }}
        >
          <div className="w-11 h-11 rounded-2xl bg-[hsl(var(--gold))]/15 text-[hsl(var(--gold))] flex items-center justify-center shrink-0">
            <Clock className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="eyebrow mb-1">
              {imminent.minutesUntil <= 0 ? t('homeView.startingNow') : t('homeView.inMinutes', { count: imminent.minutesUntil })}
            </p>
            <p className="text-sm font-medium text-foreground truncate">
              {t('homeView.prepFor', { name: imminent.client.profile.nickname || defaultClientName, time: format(parseISO(imminent.session.scheduled_for), 'h:mm a') })}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {imminent.client.hasRiskFlag
                ? t('homeView.prepSafety')
                : imminent.client.moodTrend === 'down'
                ? t('homeView.prepMoodDown')
                : imminent.client.moodTrend === 'up'
                ? t('homeView.prepMoodUp')
                : t('homeView.prepGeneral')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/therapist/client/${encodeURIComponent(imminent.client.client_user_id)}?tab=before-session`)}
            className="px-4 h-9 rounded-full bg-foreground text-background text-xs font-medium hover:bg-foreground/90 transition-colors shrink-0 inline-flex items-center gap-1.5"
          >
            <FileText className="h-3.5 w-3.5" />
            {t('homeView.openPrep')}
          </button>
        </section>
      )}

      {/* Today's sessions */}
      <section>
        <p className="eyebrow mb-3">{todaySessions.length > 0 || listedSessions.length === 0 ? t('homeView.todaysSessions') : t('homeView.upcomingSessions', 'Upcoming sessions')}</p>
        {loadingSessions ? (
          <Skeleton className="rounded-[18px] h-20" />
        ) : listedSessions.length === 0 ? (
          <div className="rounded-[18px] bg-card border border-card-border p-5 text-center">
            <p className="text-sm text-muted-foreground">{t('homeView.noSessionsBooked', 'No sessions booked yet.')}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {listedSessions.map((s) => {
              const isToday = todaySessions.includes(s);
              const join = videoJoinState(s.scheduled_for, s.duration_minutes, now, 'scheduled');
              const c = activeClients.find((cl) => cl.therapistClientId === s.therapist_client_id);
              const name = c?.profile.nickname || defaultClientName;
              const mood = c?.lastCheckIn?.mood_int;
              const stress = c?.lastCheckIn?.stress_int;
              const checkInsCount = c?.checkInCount14Days ?? 0;
              return (
                <div
                  key={s.id}
                  className="rounded-[18px] bg-card border border-card-border p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-cream text-sm font-medium shrink-0"
                      style={{ background: 'linear-gradient(135deg, hsl(var(--sage)) 0%, #6a9c8a 100%)' }}
                    >
                      {(name[0] || 'C').toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{name}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                        <Video className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {t('homeView.sessionLine', { time: format(parseISO(s.scheduled_for), isToday ? 'h:mm a' : 'EEE d MMM · h:mm a'), count: checkInsCount })}
                        </span>
                      </p>
                    </div>

                    {(mood !== undefined || stress !== undefined) && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {mood !== undefined && (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-medium tabular-nums ${moodChipColor(mood)}`}
                            title={`${t('homeView.moodLabel')}: ${mood}`}
                          >
                            <span aria-hidden="true">{t('homeView.moodLabel').charAt(0)} {mood}</span>
                            <span className="sr-only">{t('homeView.moodLabel')}: {mood}</span>
                          </span>
                        )}
                        {stress !== undefined && (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-medium tabular-nums bg-muted text-muted-foreground"
                            title={`${t('homeView.stressLabel')}: ${stress}`}
                          >
                            <span aria-hidden="true">{t('homeView.stressLabel').charAt(0)} {stress}</span>
                            <span className="sr-only">{t('homeView.stressLabel')}: {stress}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Read the client's week first, then join: makes the
                      between-session brief part of every appointment. */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => c && navigate(`/therapist/client/${encodeURIComponent(c.client_user_id)}?tab=before-session`)}
                      disabled={!c}
                      className="flex-1 min-h-10 rounded-full bg-foreground text-background text-xs font-medium hover:bg-foreground/90 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('homeView.readBrief', 'Read the brief')}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/session/${s.id}`)}
                      className="flex-1 min-h-10 rounded-full bg-card border border-card-border text-foreground text-xs font-medium hover:border-primary/40 transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('homeView.joinVideo', 'Join video')}
                    </button>
                  </div>
                  {!join.canJoin && !join.ended && (
                    <p className="text-[11px] text-muted-foreground">{t('homeView.joinOpens', 'The join button opens 10 minutes before the start.')}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Awaiting response — unread client messages */}
      {awaitingResponse.length > 0 && (
        <section>
          <p className="eyebrow mb-3 inline-flex items-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5" />
            {t('homeView.awaitingResponse')}
          </p>
          <div className="space-y-2.5">
            {awaitingResponse.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="rounded-[18px] bg-card border border-card-border p-4 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {c.profile.nickname || defaultClientName}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {t('homeView.unreadMessages', { count: c.unreadMessages })}
                  </p>
                </div>
                <button
                  onClick={() => onSelectClient(c)}
                  className="px-3 h-8 rounded-full bg-foreground text-background text-xs font-medium hover:bg-foreground/90 transition-colors shrink-0"
                >
                  {t('homeView.reply')}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Needs attention — clients gone quiet: risk flags, mood drop, no
          check-in in 7+ days, never checked in, and low engagement, sorted
          by severity. */}
      <ClientTriageList
        clients={activeClients}
        onSelectClient={onSelectClient}
        onChat={onChat ? (client) => onChat({
          therapistClientId: client.therapistClientId || client.id,
          name: client.profile.nickname || defaultClientName,
        }) : undefined}
      />

      {/* Quick note */}
      <section
        className="rounded-[20px] border border-card-border bg-card p-5"
      >
        <p className="eyebrow mb-3">{t('homeView.quickNote')}</p>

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
  );
}
