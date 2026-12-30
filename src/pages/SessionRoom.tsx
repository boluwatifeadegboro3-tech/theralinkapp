import { useEffect, useRef, useState, type ReactNode } from 'react';
import { safeHttpUrl } from '@/lib/safeUrl';
import { useNavigate, useParams } from 'react-router-dom';
import { isToday, isTomorrow } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { ExternalLink, ListChecks, CalendarPlus, MessageCircle, ChevronRight, PhoneOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSmartBack } from '@/hooks/useSmartBack';
import { usePageMeta } from '@/hooks/usePageMeta';
import { format } from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/BrandLoader';
import { SessionClientBrief } from '@/components/session/SessionClientBrief';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { fetchCallLink, type CallLink } from '@/lib/videoRoom';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { ChatDrawer } from '@/components/communication/ChatDrawer';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { downloadSessionIcs, googleCalendarUrl } from '@/lib/calendarInvite';
import sessionPhoto from '@/assets/topic-grounding.webp';
import lakePhoto from '@/assets/auth-forest-lake.webp';
import { channelId } from '@/lib/realtime';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';

function RowInner({ icon, title, detail }: { icon: ReactNode; title: string; detail: string }) {
  return (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">{icon}</span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[15px] font-semibold text-foreground">{title}</span>
        <span className="block truncate text-[13px] text-muted-foreground">{detail}</span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </>
  );
}
const rowClass = 'flex min-h-[60px] w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50';

interface SessionRow {
  id: string;
  therapist_client_id: string;
  room_name: string;
  join_url: string | null;
  scheduled_for: string;
  duration_minutes: number;
  status: string;
}

/**
 * Session room. The call itself opens in its own window (video providers
 * don't allow being placed inside another site), and this page stays open
 * beside it. Therapists get the client's full context and a quick note here,
 * so nothing needs looking up mid-session.
 */
export default function SessionRoom() {
  const say = useSay();
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user } = useAuth();
  const { t } = useTranslation(['communication', 'therapist']);
  const { goBack } = useSmartBack('/dashboard');
  usePageMeta({ title: 'Session · Theralink', description: 'Your private video session.' });
  const [session, setSession] = useState<SessionRow | null>(null);
  const [link, setLink] = useState<{ therapist: string; client: string | null } | null>(null);
  const [clientName, setClientName] = useState('');
  const [therapistName, setTherapistName] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [now, setNow] = useState(() => new Date());
  const [opened, setOpened] = useState(false);
  const [callLink, setCallLink] = useState<CallLink | null>(null);
  const [linkAttempt, setLinkAttempt] = useState(0);
  const callWindow = useRef<Window | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [ending, setEnding] = useState(false);
  const { toast } = useToast();

  // Live status: when the therapist ends the session, both pages show it has
  // finished and close the call window they opened.
  useEffect(() => {
    if (!sessionId) return;
    const channel = supabase
      .channel(`session-room-${sessionId}-${channelId()}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'therapist_client_video_sessions', filter: `id=eq.${sessionId}` },
        (payload) => setSession((prev) => (prev ? { ...prev, ...(payload.new as Partial<SessionRow>) } : prev)))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [sessionId]);
  const finished = session?.status === 'completed' || session?.status === 'cancelled';
  useEffect(() => {
    if (finished && callWindow.current && !callWindow.current.closed) callWindow.current.close();
  }, [finished]);

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(id); }, []);

  useEffect(() => {
    if (!user || !sessionId) return;
    let cancelled = false;
    (async () => {
      const { data: s, error } = await supabase.from('therapist_client_video_sessions')
        .select('id, therapist_client_id, room_name, join_url, scheduled_for, duration_minutes, status')
        .eq('id', sessionId).maybeSingle();
      if (cancelled) return;
      // A failed read must not say the session was cancelled.
      if (error) { setLoadFailed(true); setLoading(false); return; }
      if (!s) { setLoading(false); return; }
      setSession(s as SessionRow);
      const { data: tc, error: linkError } = await supabase.from('therapist_clients')
        .select('therapist_user_id, client_user_id').eq('id', (s as SessionRow).therapist_client_id).maybeSingle();
      if (cancelled) return;
      if (linkError) { setLoadFailed(true); setLoading(false); return; }
      if (tc) {
        setLink({ therapist: tc.therapist_user_id, client: tc.client_user_id });
        if (tc.therapist_user_id === user.id && tc.client_user_id) {
          const { data: prof } = await supabase.rpc('get_client_profile_for_therapist', { p_therapist_id: user.id, p_client_id: tc.client_user_id });
          if (!cancelled) setClientName(((prof as any[] | null)?.[0]?.nickname as string) || t('sessionRoom.clientFallback', 'Client'));
        } else if (tc.client_user_id === user.id) {
          const { data: d } = await (supabase.rpc as any)('get_connected_therapist_display', { p_therapist_user_id: tc.therapist_user_id }).maybeSingle();
          if (!cancelled) setTherapistName((d?.display_name as string) || t('sessionRoom.therapistFallback', 'your therapist'));
        }
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user, sessionId, t, attempt, setLoadFailed]);

  // A therapist's own Zoom link wins; otherwise the server hands out this
  // person's link once the join window opens, ready before they press Join
  // (browsers block a window opened after waiting on the network).
  const needsRoom = !!session && !session.join_url
    && videoJoinState(session.scheduled_for, session.duration_minutes, now, session.status).canJoin;
  useEffect(() => {
    if (!needsRoom || !sessionId) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clears the previous link while a fresh one is requested from the server (an external system)
    setCallLink(null);
    fetchCallLink(sessionId).then((found) => { if (!cancelled) setCallLink(found); });
    return () => { cancelled = true; };
  }, [needsRoom, sessionId, linkAttempt]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><BrandLoader /></div>;

  if (loadFailed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <LoadFailed onRetry={() => { setLoading(true); retry(); }} className="w-full max-w-md" />
      </div>
    );
  }

  const isTherapist = !!link && link.therapist === user?.id;
  const join = session ? videoJoinState(session.scheduled_for, session.duration_minutes, now, session.status) : null;
  const canJoin = !!join?.canJoin;
  const linkReady = !needsRoom || (callLink !== null && callLink.kind !== 'error');
  const url = !session ? ''
    : session.join_url ? session.join_url
    : callLink?.kind === 'provider' ? callLink.url
    : callLink?.kind === 'legacy' ? `https://meet.jit.si/${session.room_name}`
    : '';

  const openCall = () => {
    if (!safeHttpUrl(url)) return;
    // Opens the call as its own window on the left so Theralink can sit beside it.
    const w = Math.round(window.screen.availWidth * 0.62);
    const h = window.screen.availHeight;
    const win = window.open(url, 'theralink-call', `popup=yes,width=${w},height=${h},left=0,top=0`);
    callWindow.current = win;
    if (!win) window.open(url, '_blank', 'noopener');
    setOpened(true);
  };

  const endSession = async () => {
    if (!sessionId || ending) return;
    setEnding(true);
    const { data, error } = await supabase.functions.invoke('video-room', { body: { video_session_id: sessionId, action: 'end' } });
    setEnding(false);
    setConfirmEnd(false);
    if (error || !data?.ended) {
      toast({ title: t('sessionRoom.endFailed', 'The session couldn’t be ended just now'), description: t('sessionRoom.tryAgainShort', 'Please try again.'), variant: 'destructive' });
      return;
    }
    if (callWindow.current && !callWindow.current.closed) callWindow.current.close();
    setSession((prev) => (prev ? { ...prev, status: 'completed' } : prev));
  };

  const otherName = isTherapist ? clientName : therapistName;
  const start = session ? new Date(session.scheduled_for) : null;
  const minsToStart = start ? Math.round((start.getTime() - now.getTime()) / 60000) : 0;
  const countdown = minsToStart >= 2 * 1440 ? { big: t('sessionRoom.days', '{{count}} days', { count: Math.round(minsToStart / 1440) }), small: t('sessionRoom.toGo', 'to go') }
    : minsToStart >= 1440 ? { big: t('sessionRoom.tomorrow', 'Tomorrow'), small: start ? format(start, 'HH:mm') : '' }
    : minsToStart >= 60 ? { big: say('{{floor}} h {{minsToStart}} min', { floor: Math.floor(minsToStart / 60), minsToStart: minsToStart % 60 }), small: t('sessionRoom.toGo', 'to go') }
    : minsToStart > 0 ? { big: say('{{minsToStart}} min', { minsToStart }), small: t('sessionRoom.toGo', 'to go') }
    : { big: t('sessionRoom.now', 'Now'), small: '' };
  const calendarSession = session && start ? { say, id: session.id, start, durationMinutes: session.duration_minutes, joinPageUrl: `${window.location.origin}/session/${session.id}` } : null;
  const calendarChoices = calendarSession && (
    <DropdownMenuContent align="end">
      <DropdownMenuItem asChild>
        <a href={googleCalendarUrl(calendarSession)} target="_blank" rel="noopener noreferrer">{say('Google Calendar')}</a>
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={() => downloadSessionIcs(calendarSession)}>{t('sessionRoom.calendarOther', 'Apple, Outlook or other')}</DropdownMenuItem>
    </DropdownMenuContent>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      <main className="mx-auto max-w-6xl px-4 pt-4 sm:px-5">
        {!session ? (
          <div className="py-20 text-center">
            <p className="font-display text-2xl text-foreground">{t('sessionRoom.notFound', 'This session isn’t available')}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t('sessionRoom.notFoundBody', 'It may have been cancelled or moved.')}</p>
            <Button variant="outline" className="mt-6 rounded-full" onClick={() => goBack()}>{t('sessionRoom.back', 'Back')}</Button>
          </div>
        ) : (
          <div className={isTherapist ? 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]' : 'mx-auto max-w-xl'}>
            <div className="space-y-5 self-start lg:sticky lg:top-6">
              <PhotoHeader
                image={isTherapist ? lakePhoto : sessionPhoto}
                back={{ label: t('sessionRoom.back', 'Back'), onClick: () => goBack() }}
                kicker={isTherapist ? undefined : t('sessionRoom.kicker', 'Video session · {{count}} min', { count: session.duration_minutes })}
                title={isTherapist ? otherName : <>{otherName}<br /><em className="font-light">{start && format(start, 'EEEE d MMM, HH:mm')}</em></>}
                subtitle={isTherapist && start ? `${isToday(start) ? say('Today') : isTomorrow(start) ? say('Tomorrow') : format(start, 'EEEE d MMM')}, ${format(start, 'HH:mm')}. ${say('{{minutes}} min', { minutes: session.duration_minutes })}` : undefined}
              />

              <section aria-label={t('sessionRoom.joinLabel', 'Join')} className="rounded-3xl border border-border/70 bg-card p-5">
                {join?.ended ? (
                  <p className="font-display text-2xl text-foreground">{t('sessionRoom.ended', 'This session has finished.')}</p>
                ) : !isTherapist && (
                  <p className="flex items-baseline gap-2">
                    <span className="font-display text-4xl text-forest">{canJoin && minsToStart <= 0 ? t('sessionRoom.now', 'Now') : countdown.big}</span>
                    {countdown.small && minsToStart > 0 && <span className="text-sm text-muted-foreground">{countdown.small}</span>}
                  </p>
                )}
                {!isTherapist && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t('sessionRoom.meta', 'Video · {{count}} minutes · Starts {{time}}', { count: session.duration_minutes, time: start ? format(start, 'HH:mm') : '' })}
                  </p>
                )}
                {!join?.ended && (
                  <>
                    <Button size="lg" className={`${isTherapist ? '' : 'mt-4 '}h-[52px] w-full gap-2 rounded-full bg-forest text-forest-foreground hover:bg-forest/90`} onClick={openCall} disabled={!canJoin || !linkReady}>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      {opened ? t('sessionRoom.reopen', 'Reopen the call') : t('sessionRoom.join', 'Join video call')}
                    </Button>
                    <p className="mt-2 text-center text-[12.5px] text-muted-foreground">
                      {canJoin
                        ? t('sessionRoom.opensWindow', 'Opens in its own window. Keep this page open.')
                        : t('sessionRoom.opensBefore', 'Opens 10 minutes before the start')}
                    </p>
                    {isTherapist && canJoin && (
                      <Button variant="outline" className="mt-3 h-11 w-full gap-2 rounded-full border-destructive/40 text-destructive hover:bg-destructive/5 hover:text-destructive" onClick={() => setConfirmEnd(true)}>
                        <PhoneOff className="h-4 w-4" aria-hidden="true" />
                        {t('sessionRoom.end', 'End session')}
                      </Button>
                    )}
                  </>
                )}
                {needsRoom && callLink === null && (
                  <p className="mt-3 text-center text-xs text-muted-foreground" role="status">{t('sessionRoom.preparing', 'Getting your call ready…')}</p>
                )}
                {needsRoom && callLink?.kind === 'error' && (
                  <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm text-destructive" role="alert">
                    {t('sessionRoom.linkError', 'The call couldn’t be opened just now.')}
                    <Button type="button" variant="outline" size="sm" onClick={() => setLinkAttempt((n) => n + 1)}>
                      {t('sessionRoom.tryAgain', 'Try again')}
                    </Button>
                  </p>
                )}
              </section>

              {!isTherapist && !join?.ended && (
                <section aria-labelledby="before-join" className="space-y-2">
                  <h2 id="before-join" className="px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('sessionRoom.beforeJoin', 'Before you join')}</h2>
                  <ul className="flex flex-wrap gap-2">
                    {[t('sessionRoom.tipSpace', 'Quiet, private space'), t('sessionRoom.tipHeadphones', 'Headphones'), t('sessionRoom.tipCamera', 'Camera and mic on')].map((tip) => (
                      <li key={tip} className="rounded-full border border-border/70 bg-card px-3.5 py-2 text-[13.5px] text-foreground">{tip}</li>
                    ))}
                  </ul>
                </section>
              )}

              {isTherapist ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className={`h-auto min-h-[52px] whitespace-normal rounded-full bg-card text-[16px] ${!calendarSession || join?.ended ? 'col-span-2' : ''}`} onClick={() => setChatOpen(true)}>{t('therapist:workspace.message', 'Message')}</Button>
                  {calendarSession && !join?.ended && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="h-auto min-h-[52px] whitespace-normal rounded-full bg-card text-[16px]">{t('sessionRoom.calendar', 'Add to calendar')}</Button>
                      </DropdownMenuTrigger>
                      {calendarChoices}
                    </DropdownMenu>
                  )}
                </div>
              ) : (
              <section aria-labelledby="for-session" className="space-y-2">
                <h2 id="for-session" className="px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('sessionRoom.forSession', 'For this session')}</h2>
                <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border/70 bg-card">
                  <li>
                    <button type="button" className={rowClass} onClick={() => navigate('/my-therapist?tab=sessions#session-agenda')}>
                      <RowInner icon={<ListChecks className="h-4 w-4" />} title={t('sessionRoom.topics', 'Topics to talk about')} detail={t('sessionRoom.topicsDetail', 'See or add a topic')} />
                    </button>
                  </li>
                  {calendarSession && !join?.ended && (
                    <li>
                      <DropdownMenu>
                        <DropdownMenuTrigger className={rowClass}>
                          <RowInner icon={<CalendarPlus className="h-4 w-4" />} title={t('sessionRoom.calendar', 'Add to calendar')} detail={t('sessionRoom.calendarDetail', 'Google, Apple or Outlook')} />
                        </DropdownMenuTrigger>
                        {calendarChoices}
                      </DropdownMenu>
                    </li>
                  )}
                  <li>
                    <button type="button" className={rowClass} onClick={() => setChatOpen(true)}>
                      <RowInner icon={<MessageCircle className="h-4 w-4" />} title={t('sessionRoom.message', 'Message {{name}}', { name: otherName })} detail={t('sessionRoom.messageDetail', 'If you’re running late')} />
                    </button>
                  </li>
                </ul>
              </section>
              )}
            </div>

            {isTherapist && link?.client && (
              <aside aria-label={t('sessionRoom.panelLabel', 'Client details')} className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
                <SessionClientBrief clientUserId={link.client} clientName={clientName} connectionId={session.therapist_client_id} />
              </aside>
            )}
          </div>
        )}
      </main>
      <AlertDialog open={confirmEnd} onOpenChange={(o) => { if (!ending) setConfirmEnd(o); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sessionRoom.endTitle', 'End the session for both of you?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('sessionRoom.endBody', 'The call closes for you and {{name}}, and the session is marked as finished.', { name: otherName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={ending}>{t('sessionRoom.keepGoing', 'Keep going')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); void endSession(); }}
              disabled={ending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('sessionRoom.endConfirm', 'End session')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {session && (
        <ChatDrawer
          open={chatOpen}
          onOpenChange={setChatOpen}
          therapistClientId={session.therapist_client_id}
          otherPartyName={otherName}
          viewerRole={isTherapist ? 'therapist' : 'client'}
        />
      )}
    </div>
  );
}
