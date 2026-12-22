import { BrandLoader } from '@/components/BrandLoader';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Heart, CheckCircle2, ArrowRight, Clock, Mail, Check, ClipboardList, UserSearch, CalendarClock, ShieldCheck, HeartHandshake } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { SupportLink } from '@/components/shared/SupportLink';
import { THERAPIST_TIERS, THERAPIST_PRICING } from '@/lib/therapistSubscription';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import therapistWorkspacePhoto from '@/assets/therapist-workspace-hero.webp';

export default function BecomeTherapist() {
  const { t } = useTranslation('common');
  const { t: tt } = useTranslation('therapist');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  usePageMeta({
    title: t('becomeTherapistPage.meta.title'),
    description: t('becomeTherapistPage.meta.description'),
  });
  const { status, rejectionReason, loading: checkingApplication, refetch } = useTherapistApplicationStatus(user?.id);

  // Approved therapists shouldn't keep seeing the "Welcome to the network"
  // page — send them straight into the console.
  useEffect(() => {
    if (status === 'approved') navigate('/therapist', { replace: true });
  }, [status, navigate]);

  // A link into this page with a #hash (e.g. the footer's "How it works" /
  // "Pricing" links) needs to scroll to that section itself — the app's
  // global NavigationTracker resets every fresh PUSH navigation to the top
  // synchronously, which would otherwise stomp the hash target. Waiting for
  // both loading flags to clear means the target section actually exists in
  // the DOM (this page shows a plain spinner until then); the extra
  // animation-frame hop guarantees it also runs after that top-reset.
  useEffect(() => {
    if (!location.hash || authLoading || checkingApplication) return;
    const id = location.hash.slice(1);
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView();
    });
    return () => cancelAnimationFrame(raf);
  }, [location.hash, authLoading, checkingApplication]);

  // "View the client dashboard while you wait" — an explicit preview, not a
  // plain back-navigation: it must land on /dashboard flagged as a preview
  // so Dashboard's own status-aware redirect doesn't immediately bounce a
  // pending/rejected/revoked applicant straight back here.
  const previewClientDashboard = () => {
    try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {}
    navigate('/dashboard?as=client');
  };

  const handleStartApplication = () => {
    // Explicit therapist intent — persist locally and best-effort on the profile
    // so the onboarding guard never bounces the user back to the client flow.
    try { localStorage.setItem('theralink_role_intent', 'therapist'); } catch {}
    if (user) {
      void supabase.from('profiles').update({ intent_role: 'therapist' } as any).eq('id', user.id);
    }
    navigate('/therapist/onboarding');
  };

  if (authLoading || checkingApplication) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <BrandLoader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const k = (key: string, fallback: string) => t(`becomeTherapistPage.v2.${key}`, { defaultValue: fallback });
  const why = [
    { icon: ClipboardList, title: k('why.prepared.title', 'Walk in prepared'), body: k('why.prepared.body', 'Their week, summarised before each session.') },
    { icon: UserSearch, title: k('why.found.title', 'Be found'), body: k('why.found.body', 'People looking for help can find you.') },
    { icon: CalendarClock, title: k('why.rates.title', 'Your rates, your hours'), body: k('why.rates.body', 'Set your fee and schedule. Keep your earnings.') },
    { icon: ShieldCheck, title: k('why.verified.title', 'Verified network'), body: k('why.verified.body', "Every therapist's credentials are checked.") },
  ];
  const howSteps = [
    { title: k('how.apply.title', 'Apply'), body: k('how.apply.body', 'Your credentials and background. About 10 minutes.') },
    { title: k('how.review.title', 'Review'), body: k('how.review.body', 'We check your application, usually within 24 hours.') },
    { title: k('how.verify.title', 'Verify'), body: k('how.verify.body', 'A short credentials call.') },
    { title: k('how.start.title', 'Start'), body: k('how.start.body', 'Open your console and invite clients.') },
  ];
  const needs = [
    k('needs.licensed', 'Licensed therapist, counsellor or psychologist'),
    k('needs.credentials', 'Credentials from a recognised institution'),
    k('needs.experience', 'At least 2 years of clinical experience'),
    k('needs.remote', 'Able to offer remote sessions'),
  ];
  const plans = [
    { name: tt('therapistUpgradeModal.free'), limit: k('plans.free', 'Up to 3 clients'), price: '£0', monthly: false },
    { name: tt('therapistUpgradeModal.starter'), limit: k('plans.starter', 'Up to 10 clients'), price: `£${THERAPIST_PRICING.starter_monthly.amount}`, monthly: true },
    { name: tt('therapistUpgradeModal.pro'), limit: k('plans.pro', 'Unlimited clients, moderator programme'), price: `£${THERAPIST_PRICING.pro_monthly.amount}`, monthly: true },
  ];
  const label = 'mb-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';
  const h2 = 'mb-4 font-display text-[26px] leading-tight text-foreground md:text-3xl';

  return (
    <div className="min-h-screen bg-background">
      {/* Photo hero */}
      <header className="relative isolate overflow-hidden text-background">
        <img src={therapistWorkspacePhoto} alt="" width={900} height={600} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-foreground/60 via-foreground/50 to-forest" aria-hidden="true" />
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <button onClick={() => navigate('/')} className="font-display text-[22px] tracking-tight">Theralink</button>
          {!user ? (
            <button onClick={() => navigate('/auth')} className="text-sm font-medium text-background/90 hover:text-background">{t('becomeTherapistPage.signIn')}</button>
          ) : status !== 'approved' ? (
            <button onClick={() => previewClientDashboard()} className="text-sm font-medium text-background/90 hover:text-background">{t('becomeTherapistPage.dashboard')}</button>
          ) : null}
        </nav>
        <div className="mx-auto max-w-5xl px-5 pb-8 pt-40 md:pb-14 md:pt-56">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-background/85">{k('kicker', 'For therapists')}</p>
          <h1 className="mt-2 max-w-xl font-display text-[34px] leading-[1.1] md:text-5xl">
            {k('heroLead', 'Know how their week went,')} <em className="text-gold">{k('heroEm', 'before they sit down.')}</em>
          </h1>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-background/90">{k('heroSub', 'Clients check in between sessions. You get a two-minute summary. Nothing extra to fill in.')}</p>
          {status === 'none' && (
            <div className="mt-5 max-w-sm">
              <Button size="lg" onClick={handleStartApplication} className="h-[52px] w-full rounded-full bg-background text-base font-semibold text-forest hover:bg-background/90">
                {k('cta', 'Start your application')} <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
              </Button>
              <p className="mt-2.5 text-center text-[12.5px] text-background/80">{k('heroNote', 'Free to apply · About 10 minutes')}</p>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-5 py-8 md:space-y-14 md:py-12">
        {status !== 'none' && (
          <section>
              {status === 'error' ? (
                <div className="mx-auto max-w-md">
                  <Card className="border-destructive/30 bg-destructive/5">
                    <CardContent className="pt-6 text-center space-y-4">
                      <p className="text-sm text-muted-foreground">{t('becomeTherapistPage.statusCheckFailed')}</p>
                      <Button variant="outline" onClick={() => refetch()}>{t('becomeTherapistPage.tryAgain')}</Button>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="mx-auto max-w-md">
                  {status === 'pending' && (
                    <Card className="border-border bg-muted/30">
                      <CardContent className="pt-6 text-center space-y-3">
                        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mx-auto">
                          <Clock className="h-7 w-7 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground">{t('becomeTherapistPage.applicationUnderReview')}</h3>
                        <p className="text-muted-foreground text-sm">
                          {t('becomeTherapistPage.reviewingCredentials')}
                        </p>
                        <div className="p-3 bg-primary/5 rounded-lg flex items-start gap-2 text-left">
                          <Mail className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <p className="text-xs text-muted-foreground">
                            {t('becomeTherapistPage.keepEyeOnInbox')}
                          </p>
                        </div>
                        {user && (
                          <Button variant="outline" className="w-full" onClick={() => previewClientDashboard()}>
                            {t('becomeTherapistPage.continueAsUser')}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {status === 'approved' && (
                    <Card className="border-primary/30 bg-primary/5">
                      <CardContent className="pt-6 text-center space-y-4">
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                          <CheckCircle2 className="h-7 w-7 text-primary" />
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                          <TheralinkMark className="h-3 w-3" />
                          {t('becomeTherapistPage.applicationApproved')}
                        </div>
                        <h3 className="font-display font-light text-xl text-foreground">{t('becomeTherapistPage.welcomeToNetwork')}</h3>
                        <p className="text-muted-foreground text-sm">
                          {t('becomeTherapistPage.consoleReady')}
                        </p>
                        <Button variant="hero" className="w-full" onClick={() => navigate('/therapist')}>
                          {t('becomeTherapistPage.openConsole')}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {status === 'rejected' && (
                    <Card className="border-destructive/30 bg-destructive/5">
                      <CardContent className="pt-6 text-center space-y-4">
                        <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
                          <Heart className="h-7 w-7 text-destructive" />
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive bg-destructive/10 px-3 py-1 rounded-full">
                          {t('becomeTherapistPage.applicationNotApproved')}
                        </div>
                        <h3 className="text-xl font-semibold text-foreground">{t('becomeTherapistPage.thankYouForApplying')}</h3>
                        <p className="text-muted-foreground text-sm">
                          {t('becomeTherapistPage.notApprovedExplanation')}
                        </p>
                        {rejectionReason && (
                          <div className="text-left rounded-lg border border-border bg-card p-3 space-y-1">
                            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{t('becomeTherapistPage.feedback')}</p>
                            <p className="text-sm text-foreground">{rejectionReason}</p>
                          </div>
                        )}
                        <div className="flex flex-col gap-2">
                          <Button
                            className="w-full"
                            onClick={() => navigate('/therapist/onboarding')}
                          >
                            {t('becomeTherapistPage.updateAndReapply')}
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground pt-2">
                          <Trans
                            t={t}
                            i18nKey="becomeTherapistPage.believeErrorContact"
                            components={{ link: <SupportLink subject="Therapist application decision">{t('becomeTherapistPage.contactTheralinkTeam')}</SupportLink> }}
                          />
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {status === 'revoked' && (
                    <Card className="border-destructive/30 bg-destructive/5">
                      <CardContent className="pt-6 text-center space-y-4">
                        <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
                          <Heart className="h-7 w-7 text-destructive" />
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive bg-destructive/10 px-3 py-1 rounded-full">
                          {t('becomeTherapistPage.applicationRevoked')}
                        </div>
                        <h3 className="text-xl font-semibold text-foreground">{t('becomeTherapistPage.accessRemovedTitle')}</h3>
                        <p className="text-muted-foreground text-sm">
                          {t('becomeTherapistPage.accessRemovedExplanation')}
                        </p>
                        <p className="text-xs text-muted-foreground pt-2">
                          <Trans
                            t={t}
                            i18nKey="becomeTherapistPage.believeErrorContact"
                            components={{ link: <SupportLink subject="Therapist access removed">{t('becomeTherapistPage.contactTheralinkTeam')}</SupportLink> }}
                          />
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
          </section>
        )}

        <section aria-labelledby="bt-why">
          <p className={label}>{k('whyKicker', 'Why join')}</p>
          <h2 id="bt-why" className={h2}>{k('whyLead', 'Less admin,')} <em className="text-gold-ink">{k('whyEm', 'not more.')}</em></h2>
          <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {why.map(({ icon: Icon, title, body }) => (
              <li key={title} className="rounded-2xl border border-card-border bg-card p-4">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-forest/10 text-forest" aria-hidden="true"><Icon className="h-5 w-5" strokeWidth={1.8} /></span>
                <h3 className="font-sans text-[14.5px] font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-[12.5px] leading-snug text-muted-foreground">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" aria-labelledby="bt-how" style={{ scrollMarginTop: '5rem' }}>
          <p className={label}>{k('howKicker', 'How it works')}</p>
          <h2 id="bt-how" className={h2}>{k('howLead', 'From application')} <em className="text-gold-ink">{k('howEm', 'to first client')}</em></h2>
          <ol className="divide-y divide-card-border rounded-2xl border border-card-border bg-card px-4">
            {howSteps.map((st, i) => (
              <li key={st.title} className="flex items-start gap-3 py-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-[12px] font-bold text-forest-foreground" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="font-sans text-[14.5px] font-semibold text-foreground">{st.title}</h3>
                  <p className="text-[12.5px] text-muted-foreground">{st.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="bt-needs">
          <p className={label}>{k('needsKicker', 'Who can apply')}</p>
          <h2 id="bt-needs" className={h2}>{k('needsLead', 'What')} <em className="text-gold-ink">{k('needsEm', 'you need')}</em></h2>
          <ul className="space-y-2.5 rounded-2xl border border-card-border bg-card p-4">
            {needs.map((n) => (
              <li key={n} className="flex items-start gap-2.5 text-[14px] text-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" /> {n}
              </li>
            ))}
          </ul>
        </section>

        <section id="pricing" aria-labelledby="bt-pricing" style={{ scrollMarginTop: '5rem' }}>
          <p className={label}>{k('pricingKicker', 'Pricing')}</p>
          <h2 id="bt-pricing" className={h2}>{k('pricingLead', 'Start free.')} <em className="text-gold-ink">{k('pricingEm', 'Upgrade as you grow.')}</em></h2>
          <div className="rounded-2xl border border-card-border bg-card px-4 pb-4">
            <ul className="divide-y divide-card-border">
              {plans.map((pl) => (
                <li key={pl.name} className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="font-semibold text-foreground">{pl.name}</p>
                    <p className="text-[12.5px] text-muted-foreground">{pl.limit}</p>
                  </div>
                  <p className="shrink-0 font-display text-[22px] text-foreground">
                    {pl.price}{pl.monthly && <span className="font-sans text-[12px] text-muted-foreground">{k('perMonth', '/month')}</span>}
                  </p>
                </li>
              ))}
            </ul>
            <p className="rounded-xl bg-muted/60 px-3 py-2.5 text-[12.5px] text-muted-foreground">{k('everyPlan', 'Every plan: full console, tools, progress tracking and AI session prep.')}</p>
          </div>
          <p className="mt-3 flex items-center gap-2.5 rounded-2xl bg-forest/10 px-4 py-3 text-[13.5px] text-foreground">
            <HeartHandshake className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            {k('clientsFree', 'Clients never pay to join you, check in, do your practices or message you. Session fees are yours to set.')}
          </p>
          <p className="mt-3 text-center text-[11.5px] text-muted-foreground">{k('gbp', 'Prices in GBP. Cancel anytime.')}</p>
        </section>

        {status === 'none' && (
          <section className="rounded-3xl bg-forest px-5 py-8 text-center text-forest-foreground">
            <h2 className="font-display text-[26px] leading-tight">{k('endTitle', 'Spend your time on therapy, not paperwork.')}</h2>
            <Button size="lg" onClick={handleStartApplication} className="mt-5 h-[52px] w-full max-w-sm rounded-full bg-background text-base font-semibold text-forest hover:bg-background/90">
              {k('cta', 'Start your application')} <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </Button>
          </section>
        )}
      </main>
    </div>
  );
}
