import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Heart, Shield, Users, CheckCircle2, ArrowRight, Briefcase, Clock, DollarSign, Award, Loader2, Mail } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { SupportLink } from '@/components/shared/SupportLink';
import { THERAPIST_TIERS, THERAPIST_PRICING } from '@/lib/therapistSubscription';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';

export default function BecomeTherapist() {
  const { t } = useTranslation('common');
  const { t: tt } = useTranslation('therapist');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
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

  const benefits = [
    { icon: Users, title: t('becomeTherapistPage.benefits.reachClients.title'), description: t('becomeTherapistPage.benefits.reachClients.description') },
    { icon: Briefcase, title: t('becomeTherapistPage.benefits.flexiblePractice.title'), description: t('becomeTherapistPage.benefits.flexiblePractice.description') },
    { icon: DollarSign, title: t('becomeTherapistPage.benefits.competitiveRates.title'), description: t('becomeTherapistPage.benefits.competitiveRates.description') },
    { icon: Shield, title: t('becomeTherapistPage.benefits.verifiedPlatform.title'), description: t('becomeTherapistPage.benefits.verifiedPlatform.description') },
  ];

  const requirements = t('becomeTherapistPage.requirements', { returnObjects: true }) as string[];

  const steps = [
    { step: 1, title: t('becomeTherapistPage.steps.apply.title'), description: t('becomeTherapistPage.steps.apply.description') },
    { step: 2, title: t('becomeTherapistPage.steps.review.title'), description: t('becomeTherapistPage.steps.review.description') },
    { step: 3, title: t('becomeTherapistPage.steps.verify.title'), description: t('becomeTherapistPage.steps.verify.description') },
    { step: 4, title: t('becomeTherapistPage.steps.start.title'), description: t('becomeTherapistPage.steps.start.description') },
  ];

  if (authLoading || checkingApplication) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-display font-light text-lg tracking-tight text-foreground">
              Thera<span className="text-primary">link</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            {!user && (
              <Button variant="ghost" size="sm" onClick={() => navigate('/auth')}>{t('becomeTherapistPage.signIn')}</Button>
            )}
            {user && status !== 'approved' && (
              <Button variant="ghost" size="sm" onClick={() => previewClientDashboard()}>{t('becomeTherapistPage.dashboard')}</Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <>
            {/* ─── Hero ─── */}
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-6">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                <Award className="h-4 w-4" />
                {t('becomeTherapistPage.heroBadge')}
              </div>
              <h1 className="font-display font-light text-4xl md:text-5xl text-foreground leading-[1.05] tracking-tight">
                {t('becomeTherapistPage.heroTitle')}
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {t('becomeTherapistPage.heroSubtitle')}
              </p>

              {/* Application Status or CTA */}
              {status === 'error' ? (
                <div className="max-w-md mx-auto">
                  <Card className="border-destructive/30 bg-destructive/5">
                    <CardContent className="pt-6 text-center space-y-4">
                      <p className="text-sm text-muted-foreground">{t('becomeTherapistPage.statusCheckFailed')}</p>
                      <Button variant="outline" onClick={() => refetch()}>{t('becomeTherapistPage.tryAgain')}</Button>
                    </CardContent>
                  </Card>
                </div>
              ) : status !== 'none' ? (
                <div className="max-w-md mx-auto">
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
                            onClick={async () => {
                              try {
                                const { error } = await supabase
                                  .from('therapist_applications')
                                  .delete()
                                  .eq('user_id', user!.id);
                                if (error) throw error;
                                navigate('/therapist/onboarding');
                                toast({
                                  title: t('becomeTherapistPage.reapplyFromStart'),
                                  description: t('becomeTherapistPage.reapplyDesc'),
                                });
                              } catch (err: any) {
                                toast({
                                  title: t('becomeTherapistPage.errorTitle'),
                                  description: err.message || t('becomeTherapistPage.couldNotStartNewApplication'),
                                  variant: 'destructive',
                                });
                              }
                            }}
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
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button size="lg" onClick={handleStartApplication} className="text-base px-8 py-6">
                    {t('becomeTherapistPage.startApplication')}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <p className="text-sm text-muted-foreground">Free to apply · No commitment</p>
                </div>
              )}
            </div>

            {/* ─── Benefits ─── */}
            <section className="mb-16">
              <h2 className="font-display font-light text-2xl md:text-3xl text-center text-foreground mb-8">{t('becomeTherapistPage.whyJoinTitle')}</h2>
              <div className="grid sm:grid-cols-2 border-t border-border">
                {benefits.map((benefit) => (
                  <div key={benefit.title} className="flex items-start gap-4 border-b border-border py-6 sm:px-6">
                    <div className="w-10 h-10 shrink-0 rounded-[10px] bg-primary/10 flex items-center justify-center">
                      <benefit.icon className="h-5 w-5 text-primary" strokeWidth={1.6} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{benefit.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ─── How It Works ─── */}
            <section className="mb-16">
              <h2 className="font-display font-light text-2xl md:text-3xl text-center text-foreground mb-8">{t('becomeTherapistPage.howItWorksTitle')}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
                {steps.map((s, i) => (
                  <div key={s.step} className="relative">
                    <Card className="border-border h-full">
                      <CardContent className="pt-6 text-center space-y-2">
                        <div className="w-10 h-10 mx-auto rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                          {s.step}
                        </div>
                        <h3 className="font-semibold text-foreground">{s.title}</h3>
                        <p className="text-sm text-muted-foreground">{s.description}</p>
                      </CardContent>
                    </Card>
                    {i < steps.length - 1 && (
                      <div className="hidden lg:block absolute top-1/2 -right-2 transform -translate-y-1/2">
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* ─── Requirements ─── */}
            <section className="mb-16 max-w-2xl mx-auto">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-center">{t('becomeTherapistPage.requirementsTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {requirements.map((req) => (
                      <li key={req} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-foreground text-sm">{req}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </section>

            {/* ─── Pricing ─── */}
            <section className="mb-16 max-w-4xl mx-auto">
              <h2 className="font-display font-light text-2xl md:text-3xl text-center text-foreground mb-2">{t('becomeTherapistPage.pricingTitle')}</h2>
              <p className="text-center text-muted-foreground text-sm mb-8">{t('becomeTherapistPage.pricingSubtitle')}</p>
              <div className="grid sm:grid-cols-3 gap-4">
                <Card className="border-border">
                  <CardContent className="pt-6 space-y-3">
                    <h3 className="font-semibold text-lg text-foreground">{tt('therapistUpgradeModal.free')}</h3>
                    <p className="text-2xl font-bold text-foreground">£0</p>
                    <ul className="space-y-1.5">
                      {THERAPIST_TIERS.free.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="pt-6 space-y-3">
                    <h3 className="font-semibold text-lg text-foreground">{tt('therapistUpgradeModal.starter')}</h3>
                    <p className="text-2xl font-bold text-foreground">
                      £{THERAPIST_PRICING.starter_monthly.amount}
                      <span className="text-sm font-normal text-muted-foreground">/{tt('therapistUpgradeModal.monthly').toLowerCase()}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{THERAPIST_PRICING.starter_annual.savings} {t('becomeTherapistPage.billedAnnually')}</p>
                    <ul className="space-y-1.5">
                      {THERAPIST_TIERS.starter.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
                <Card className="border-primary/30 bg-primary/5">
                  <CardContent className="pt-6 space-y-3">
                    <h3 className="font-semibold text-lg text-foreground">{tt('therapistUpgradeModal.pro')}</h3>
                    <p className="text-2xl font-bold text-foreground">
                      £{THERAPIST_PRICING.pro_monthly.amount}
                      <span className="text-sm font-normal text-muted-foreground">/{tt('therapistUpgradeModal.monthly').toLowerCase()}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{THERAPIST_PRICING.pro_annual.savings} {t('becomeTherapistPage.billedAnnually')}</p>
                    <ul className="space-y-1.5">
                      {THERAPIST_TIERS.pro.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
              <p className="text-center text-xs text-muted-foreground mt-4">{t('becomeTherapistPage.pricingFootnote')}</p>
            </section>

            {/* ─── Bottom CTA ─── */}
            {status === 'none' && (
              <section className="text-center max-w-xl mx-auto">
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="pt-8 pb-8 space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                      <TheralinkMark className="h-7 w-7 text-primary" />
                    </div>
                    <h2 className="font-display font-light text-xl text-foreground">{t('becomeTherapistPage.readyToMakeDifference')}</h2>
                    <p className="text-muted-foreground text-sm">
                      {t('becomeTherapistPage.joinNetworkDesc')}
                    </p>
                    <Button size="lg" onClick={handleStartApplication} className="w-full sm:w-auto px-8">
                      {t('becomeTherapistPage.applyNow')}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </section>
            )}
          </>
      </main>
    </div>
  );
}
