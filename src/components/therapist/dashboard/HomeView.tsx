import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { parseISO, startOfDay, endOfDay, differenceInMinutes } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Video, FileText, ChevronRight, MessageCircle, Check, ChevronsUpDown, Users, CalendarPlus, Plus, ChevronDown, Briefcase } from 'lucide-react';
import { lastWorkspaceClient, pickWorkspaceClient } from '@/lib/lastWorkspaceClient';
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
import { Skeleton } from '@/components/ui/skeleton';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { SetupChecklist } from './SetupChecklist';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScheduleVideoModal } from '@/components/communication';
import workspacePhoto from '@/assets/therapist-workspace-hero.webp';

interface HomeViewProps {
  activeClients: Client[];
  assignments: Assignment[];
  sessionsThisWeek: number;
  onSelectClient: (client: Client) => void;
  onInviteClick: () => void;
  onJumpToInsights?: () => void;
  onOpenWorkspace?: () => void;
  onRemoveDemoClients?: () => void | Promise<void>;
  onAddExampleClient?: () => void;
  onChat?: (info: { therapistClientId: string; name: string }) => void;
  /** Opens another console section (Clients, Messages, Sessions). */
  onOpenView?: (view: 'clients' | 'messages' | 'sessions') => void;
}

interface SessionRow {
  id: string;
  scheduled_for: string;
  duration_minutes: number;
  therapist_client_id: string;
}

export function HomeView({
  activeClients,
  sessionsThisWeek,
  onSelectClient,
  onInviteClick,
  onJumpToInsights,
  onOpenWorkspace,
  onRemoveDemoClients,
  onAddExampleClient,
  onChat,
  onOpenView,
}: HomeViewProps) {
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [removingDemo, setRemovingDemo] = useState(false);
  const [bookPickerOpen, setBookPickerOpen] = useState(false);
  const [bookingClient, setBookingClient] = useState<Client | null>(null);
  const hasDemoClients = activeClients.some((c) => c.is_demo);
  const defaultClientName = t('homeView.defaultClientName');

  const [todaySessions, setTodaySessions] = useState<SessionRow[]>([]);
  // Next booked sessions after today, listed when today itself is empty.
  const [upcomingSessions, setUpcomingSessions] = useState<SessionRow[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [pendingRequests, setPendingRequests] = useState(0);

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
  const [noteOpen, setNoteOpen] = useState(false);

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

  // 60s ticker so 'in N min' on session cards counts down live
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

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

  // suppress unused-warning for prop reserved for future jump action
  void onJumpToInsights;
  void sessionsThisWeek;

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
  // Book goes straight to booking: choose the client, then the date and time.
  const bookable = activeClients.filter((c) => !!c.therapistClientId);
  const startBooking = () => {
    if (bookable.length === 1) setBookingClient(bookable[0]);
    else setBookPickerOpen(true);
  };
  const glass = 'relative flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2 text-center text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

  return (
    <div className="px-5 md:px-8 lg:px-10 pb-8 md:py-6 max-w-[1400px] mx-auto space-y-8 md:space-y-10">
      {/* Photo greeting with the three places a therapist goes most. */}
      <section aria-labelledby="therapist-greeting" className="relative isolate -mx-5 overflow-hidden text-white md:mx-0 md:rounded-[28px]">
        <img src={workspacePhoto} alt="" width={1600} height={1000} className="absolute inset-0 -z-10 h-full w-full object-cover" />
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

      {pendingRequests > 0 && (
        <Link
          to="/therapist?tab=requests"
          className="flex items-center gap-2.5 rounded-2xl border border-card-border bg-card px-4 py-3 text-[14px] text-foreground hover:bg-muted/40"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
          <span className="min-w-0 flex-1">{t('homeView.newRequests', { count: pendingRequests, defaultValue_one: '{{count}} new request waiting for you', defaultValue_other: '{{count}} new requests waiting for you' })}</span>
          <span className="shrink-0 text-[13.5px] font-semibold text-forest">{t('homeView.review', 'Review')}</span>
        </Link>
      )}

      <CredentialReverificationBanner />

      <SetupChecklist activeClientCount={activeClients.filter((c) => !c.is_demo).length} onInviteClick={onInviteClick} />

      {onAddExampleClient && !hasDemoClients && (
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

      {/* Today's sessions */}
      <section aria-labelledby="todays-sessions">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 id="todays-sessions" className="font-display text-[23px] leading-tight text-foreground">
            {t('homeView.todayWord', "Today's")} <span className="italic font-light text-[#4b7a63]">{t('homeView.sessionsWord', 'sessions')}</span>
          </h2>
          <button type="button" onClick={() => onOpenView?.('sessions')} className="shrink-0 text-[13.5px] font-semibold text-forest">
            {t('homeView.allSessions', 'All sessions')}
          </button>
        </div>
        {loadingSessions ? (
          <Skeleton className="rounded-[20px] h-36" />
        ) : todaySessions.length === 0 ? (
          <div className="rounded-[20px] border border-card-border bg-card px-5 py-6 text-center">
            <p className="text-[15px] font-semibold text-foreground">{t('homeView.nothingToday', 'Nothing booked today')}</p>
            {nextUpcoming && (
              <p className="mt-1 text-[13.5px] text-muted-foreground">
                {t('homeView.nextSessionLine', 'Next: {{when}} with {{name}}', { when: format(parseISO(nextUpcoming.scheduled_for), 'EEEE d MMM · h:mm a'), name: nextUpcomingClient?.profile.nickname || defaultClientName })}
              </p>
            )}
            <button type="button" onClick={startBooking} className="mx-auto mt-2 flex min-h-11 items-center justify-center px-4 text-[14px] font-semibold text-forest hover:underline">
              {t('homeView.bookSession', 'Book a session')}
            </button>
          </div>
        ) : (
          <>
          <div className="space-y-2.5 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            {todaySessions.map((s) => {
              const c = activeClients.find((cl) => cl.therapistClientId === s.therapist_client_id);
              const name = c?.profile.nickname || defaultClientName;
              const checkInsCount = c?.checkInCount14Days ?? 0;
              const minsUntil = differenceInMinutes(parseISO(s.scheduled_for), now);
              return (
                <div key={s.id} className="rounded-[20px] border border-card-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-forest/80 font-display text-[19px] text-white" aria-hidden="true">
                      {(name[0] || 'C').toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold text-foreground">{name}</p>
                      <p className="text-[12.5px] text-muted-foreground">{t('homeView.videoCheckIns', 'Video · {{count}} check-ins', { count: checkInsCount })}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[15px] font-semibold text-forest">{format(parseISO(s.scheduled_for), 'h:mm a')}</p>
                      {minsUntil >= 0 && minsUntil <= 60 && (
                        <p className="text-[11.5px] font-semibold text-secondary">{minsUntil === 0 ? t('homeView.startingNow') : t('homeView.inMinutes', { count: minsUntil })}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => c && navigate(`/therapist/client/${encodeURIComponent(c.client_user_id)}?tab=before-session`)}
                      disabled={!c}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-forest text-[14px] font-semibold text-forest-foreground hover:bg-forest/90 disabled:opacity-50"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      {t('homeView.readBrief', 'Read the brief')}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/session/${s.id}`)}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-card-border text-[14px] font-semibold text-foreground hover:bg-muted/40"
                    >
                      <Video className="h-4 w-4" aria-hidden="true" />
                      {t('homeView.joinVideo', 'Join video')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {todaySessions.some((s) => { const j = videoJoinState(s.scheduled_for, s.duration_minutes, now, 'scheduled'); return !j.canJoin && !j.ended; }) && (
            <p className="mt-2 text-center text-[12px] text-muted-foreground">{t('homeView.joinOpensShort', 'Join opens 10 minutes before the start.')}</p>
          )}
          </>
        )}
      </section>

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

      {/* Quick note: folded to one row until opened. */}
      <section className="rounded-[18px] border border-card-border bg-card">
        <button
          type="button"
          aria-expanded={noteOpen}
          onClick={() => setNoteOpen((v) => !v)}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[15px] font-semibold text-foreground"
        >
          <Plus className={`h-4 w-4 text-forest transition-transform ${noteOpen ? 'rotate-45' : ''}`} aria-hidden="true" />
          {t('homeView.quickNoteShort', 'Quick note')}
          <ChevronRight className={`ml-auto h-4 w-4 text-muted-foreground transition-transform ${noteOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
        </button>
        {noteOpen && <div className="px-4 pb-4">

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
                type="button"
                onClick={saveQuickNote}
                disabled={!noteText.trim() || !noteClientId || noteSaving}
                className="px-5 h-10 rounded-full bg-forest text-forest-foreground text-[13.5px] font-semibold hover:bg-forest/90 transition-colors disabled:opacity-50"
              >
                {noteSaved ? t('homeView.saved') : noteSaving ? t('homeView.saving') : t('homeView.saveNote')}
              </button>
            </div>
          </div>
        )}
        </div>}
      </section>

      <Dialog open={bookPickerOpen} onOpenChange={setBookPickerOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('homeView.bookFor', 'Who is the session for?')}</DialogTitle>
            <DialogDescription>
              {bookable.length > 0
                ? t('homeView.bookForBody', 'Choose a client, then pick the date and time.')
                : t('homeView.bookNoClients', 'You need a client on your list before you can book a session.')}
            </DialogDescription>
          </DialogHeader>
          {bookable.length > 0 ? (
            <ul className="max-h-[50vh] space-y-2 overflow-y-auto py-1">
              {bookable.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => { setBookPickerOpen(false); setBookingClient(c); }}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-card-border bg-card px-4 text-left text-[15px] font-medium text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="truncate">{c.profile.nickname || defaultClientName}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <button
              type="button"
              onClick={() => { setBookPickerOpen(false); onInviteClick(); }}
              className="flex h-12 w-full items-center justify-center rounded-full bg-forest px-6 text-[15px] font-semibold text-forest-foreground hover:opacity-90"
            >
              {t('homeView.bookAddClient', 'Add a client')}
            </button>
          )}
        </DialogContent>
      </Dialog>
      {bookingClient?.therapistClientId && (
        <ScheduleVideoModal
          open
          onOpenChange={(open) => { if (!open) setBookingClient(null); }}
          therapistClientId={bookingClient.therapistClientId}
          clientName={bookingClient.profile.nickname || defaultClientName}
        />
      )}
    </div>
  );
}
