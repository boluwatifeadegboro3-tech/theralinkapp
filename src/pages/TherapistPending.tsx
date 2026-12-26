import { SplashScreen } from '@/components/SplashScreen';
import { useEffect } from 'react';
import { channelId } from '@/lib/realtime';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Check, ChevronRight, LogOut, RefreshCw, Smartphone, UserCheck } from 'lucide-react';
import heroPhoto from '@/assets/therapist-workspace-hero.webp';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAuth } from '@/lib/auth';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import { useApplicationAsk, usePartName } from '@/hooks/useApplicationAsk';
import { useSay } from '@/i18n/plain';

export default function TherapistPending() {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const { user, signOut, loading: authLoading } = useAuth();
  const { status, rejectionReason, loading, refetch } = useTherapistApplicationStatus(user?.id);
  const { parts: asked } = useApplicationAsk(user?.id, status);
  const partName = usePartName();

  // Redirect unauthenticated users
  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  // Auto-redirect if approved or no application. A transient fetch error
  // ('error') is deliberately NOT treated like 'none' here — unlike the
  // app-wide splash in AuthenticatedRedirect, this page already has its own
  // small spinner, so it's safe to just show a retry state instead of
  // guessing where to send someone whose real status we don't actually know.
  useEffect(() => {
    if (loading) return;
    if (status === 'approved') navigate('/therapist?view=profile&section=availability');
    if (status === 'none') navigate('/dashboard');
  }, [status, loading, navigate]);

  // Realtime + polling: route the therapist into the console the moment
  // their application flips to approved, without requiring a sign-out.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`therapist-app-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'therapist_applications', filter: `user_id=eq.${user.id}` },
        (payload: any) => {
          if (payload?.new?.status === 'approved') {
            refetch();
            navigate('/therapist?view=profile&section=availability');
          }
        },
      )
      .subscribe();
    const poll = setInterval(() => { refetch(); }, 30000);
    return () => { supabase.removeChannel(channel); clearInterval(poll); };
  }, [user?.id, navigate, refetch]);

  if (authLoading || loading) {
    return <SplashScreen />;
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const k = (key: string) => t(`pending.v2.${key}`);
  const statusTitle =
    status === 'pending' ? k('pendingTitle')
    : status === 'rejected' ? t('pending.rejected.title')
    : status === 'revoked' ? t('pending.revoked.title')
    : t('pending.error.title');
  const statusSub =
    status === 'pending' ? k('pendingSub')
    : status === 'rejected' ? t('pending.rejected.description')
    : status === 'revoked' ? t('pending.revoked.description')
    : t('pending.error.description');

  const steps = [
    { state: 'done' as const, title: k('stepSent'), body: user?.email ?? '' },
    { state: 'now' as const, title: k('stepChecking'), body: k('stepCheckingBody') },
    { state: 'next' as const, title: k('stepUnlock'), body: k('stepUnlockBody') },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="relative h-64 overflow-hidden text-primary-foreground sm:h-72">
        <img src={heroPhoto} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/20 via-forest/50 to-forest/90" aria-hidden="true" />
        <div className="relative mx-auto flex h-full max-w-2xl flex-col px-5">
          <div className="flex items-center justify-between pt-4">
            <button onClick={() => navigate('/')} className="flex items-center gap-2" aria-label={say('Theralink home')}>
              <TheralinkLogo size="sm" />
              <span className="font-serif text-xl">Theralink</span>
            </button>
            <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
              <LogOut className="mr-1 h-4 w-4" aria-hidden="true" /> {t('pending.signOut')}
            </Button>
          </div>
          <div className="mt-auto pb-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] opacity-85">{k('kicker')}</p>
            <h1 className="mt-1.5 font-serif text-3xl leading-tight sm:text-4xl">{statusTitle}</h1>
            <p className="mt-2 max-w-md text-sm opacity-90">{statusSub}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-6 pb-12">
        {status === 'pending' && (
          <>
            {asked.length > 0 && (
              <section aria-labelledby="asked-title" className="mb-6 rounded-3xl bg-warning/15 px-5 py-5">
                <h2 id="asked-title" className="font-sans text-[17px] font-semibold text-foreground">{say('We need a little more from you')}</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-foreground">
                  {asked.map((p) => <li key={p.key}>{partName(p.key)}</li>)}
                </ul>
                <Button className="mt-4 h-12 w-full rounded-full" onClick={() => navigate('/therapist/onboarding')}>{say('Add what is missing')}</Button>
              </section>
            )}
            <ol className="rounded-3xl border border-border bg-card px-5 pt-5" aria-label={k('progressLabel')}>
              {steps.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 pb-5" aria-current={s.state === 'now' ? 'step' : undefined}>
                  {i < steps.length - 1 && (
                    <span
                      className={`absolute left-[13px] top-8 bottom-1 w-0.5 ${s.state === 'done' ? 'bg-forest' : 'bg-border'}`}
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                      s.state === 'done' ? 'border-forest bg-forest text-primary-foreground'
                      : s.state === 'now' ? 'border-forest bg-card'
                      : 'border-border bg-card'
                    }`}
                    aria-hidden="true"
                  >
                    {s.state === 'done' && <Check className="h-4 w-4" />}
                    {s.state === 'now' && <span className="h-2.5 w-2.5 rounded-full bg-forest" />}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{s.title}</p>
                    <p className="break-words text-sm text-muted-foreground">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <h2 className="mx-1 mb-2.5 mt-7 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {k('whileYouWait')}
            </h2>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  try { sessionStorage.setItem('therapist_preview_client', '1'); } catch { /* storage unavailable */ }
                  navigate('/dashboard?as=client');
                }}
                className="flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/10" aria-hidden="true">
                  <Smartphone className="h-5 w-5 text-forest" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-foreground">{k('tryTitle')}</span>
                  <span className="block text-sm text-muted-foreground">{k('tryBody')}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/10" aria-hidden="true">
                  <UserCheck className="h-5 w-5 text-forest" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground">{k('profileTitle')}</span>
                  <span className="block text-sm text-muted-foreground">{k('profileBody')}</span>
                </span>
              </div>
            </div>
          </>
        )}

        {status === 'rejected' && rejectionReason && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="mb-1 text-xs font-medium text-muted-foreground">{t('pending.rejected.reasonLabel')}</p>
            <p className="text-sm text-foreground">{rejectionReason}</p>
          </div>
        )}

        {(status === 'rejected' || status === 'revoked') && (
          <div className="mt-4 space-y-2">
            <Button className="h-12 w-full rounded-full" onClick={() => navigate('/therapist/onboarding')}>
              {status === 'rejected' ? t('pending.rejected.reapply') : t('pending.revoked.reapply')}
            </Button>
            {status === 'revoked' && (
              <Button variant="outline" className="h-12 w-full rounded-full" onClick={() => navigate('/dashboard')}>
                {k('clientDashboard')}
              </Button>
            )}
          </div>
        )}

        {status === 'error' && (
          <Button className="h-12 w-full rounded-full" onClick={() => refetch()}>
            <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" /> {t('pending.error.retry')}
          </Button>
        )}

        {status !== 'error' && (
          <p className="mt-7 text-center text-sm text-muted-foreground">
            {k('question')}{' '}
            <button type="button" onClick={() => navigate('/contact')} className="font-semibold text-forest underline underline-offset-4">
              {t('pending.contactSupport')}
            </button>
          </p>
        )}
      </main>
    </div>
  );
}
