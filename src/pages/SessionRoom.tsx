import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, Video, PanelRight } from 'lucide-react';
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
  const { sessionId } = useParams<{ sessionId: string }>();
  const { user } = useAuth();
  const { t } = useTranslation('communication');
  const { goBack } = useSmartBack('/dashboard');
  usePageMeta({ title: 'Session · Theralink', description: 'Your private video session.' });
  const [session, setSession] = useState<SessionRow | null>(null);
  const [link, setLink] = useState<{ therapist: string; client: string | null } | null>(null);
  const [clientName, setClientName] = useState('');
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [opened, setOpened] = useState(false);
  const [callLink, setCallLink] = useState<CallLink | null>(null);
  const [linkAttempt, setLinkAttempt] = useState(0);

  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(id); }, []);

  useEffect(() => {
    if (!user || !sessionId) return;
    let cancelled = false;
    (async () => {
      const { data: s } = await supabase.from('therapist_client_video_sessions')
        .select('id, therapist_client_id, room_name, join_url, scheduled_for, duration_minutes, status')
        .eq('id', sessionId).maybeSingle();
      if (cancelled) return;
      if (!s) { setLoading(false); return; }
      setSession(s as SessionRow);
      const { data: tc } = await supabase.from('therapist_clients')
        .select('therapist_user_id, client_user_id').eq('id', (s as SessionRow).therapist_client_id).maybeSingle();
      if (cancelled) return;
      if (tc) {
        setLink({ therapist: tc.therapist_user_id, client: tc.client_user_id });
        if (tc.therapist_user_id === user.id && tc.client_user_id) {
          const { data: prof } = await supabase.rpc('get_client_profile_for_therapist', { p_therapist_id: user.id, p_client_id: tc.client_user_id });
          if (!cancelled) setClientName(((prof as any[] | null)?.[0]?.nickname as string) || t('sessionRoom.clientFallback', 'Client'));
        }
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user, sessionId, t]);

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
    if (!url) return;
    // Opens the call as its own window on the left so Theralink can sit beside it.
    const w = Math.round(window.screen.availWidth * 0.62);
    const h = window.screen.availHeight;
    const win = window.open(url, 'theralink-call', `popup=yes,width=${w},height=${h},left=0,top=0`);
    if (!win) window.open(url, '_blank', 'noopener');
    setOpened(true);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-30 border-b border-card-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <button type="button" onClick={() => goBack()} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> {t('sessionRoom.back', 'Back')}
          </button>
          {session && <span className="text-xs text-muted-foreground">{format(new Date(session.scheduled_for), 'EEE d MMM · h:mm a')}</span>}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-6">
        {!session ? (
          <div className="py-20 text-center">
            <p className="font-display text-2xl text-foreground">{t('sessionRoom.notFound', 'This session isn’t available')}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t('sessionRoom.notFoundBody', 'It may have been cancelled or moved.')}</p>
          </div>
        ) : (
          <div className={isTherapist ? 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]' : ''}>
            <section className="self-start lg:sticky lg:top-6 rounded-3xl border border-primary/20 bg-primary/[0.04] p-6 md:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Video className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="mt-4 font-display text-3xl text-foreground">
                {isTherapist
                  ? t('sessionRoom.titleTherapist', 'Session with {{name}}', { name: clientName })
                  : t('sessionRoom.titleClient', 'Your session')}
              </h1>
              <p className="mt-2 max-w-prose text-sm text-muted-foreground">
                {join?.ended
                  ? t('sessionRoom.ended', 'This session has finished.')
                  : join?.canJoin
                    ? t('sessionRoom.howItWorks', 'The call opens in its own window. No app or account needed. Keep this page open beside it.')
                    : t('sessionRoom.opensIn', 'The call opens 10 minutes before the start (in {{count}} min).', { count: join?.opensInMinutes ?? 0 })}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button size="lg" className="gap-2 rounded-full" onClick={openCall} disabled={!canJoin || !linkReady}>
                  <ExternalLink className="h-4 w-4" />
                  {opened ? t('sessionRoom.reopen', 'Reopen the call') : t('sessionRoom.join', 'Join video call')}
                </Button>
                {isTherapist && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('sessionRoom.panelHint', 'Client details are on this page while you talk')}
                  </span>
                )}
              </div>
              {needsRoom && callLink === null && (
                <p className="mt-3 text-xs text-muted-foreground" role="status">{t('sessionRoom.preparing', 'Getting your call ready…')}</p>
              )}
              {needsRoom && callLink?.kind === 'error' && (
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-destructive" role="alert">
                  {t('sessionRoom.linkError', 'The call couldn’t be opened just now.')}
                  <Button type="button" variant="outline" size="sm" onClick={() => setLinkAttempt((n) => n + 1)}>
                    {t('sessionRoom.tryAgain', 'Try again')}
                  </Button>
                </p>
              )}
            </section>

            {isTherapist && link?.client && (
              <aside aria-label={t('sessionRoom.panelLabel', 'Client details')} className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
                <SessionClientBrief clientUserId={link.client} clientName={clientName} />
              </aside>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
