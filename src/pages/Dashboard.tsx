import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { SplashScreen } from '@/components/SplashScreen';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo } from '@/hooks/useDashboardData';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { calculateStreakWithShield } from '@/lib/streakShield';
import { useTheraMoment } from '@/components/feedback/TheraMoment';
import { markDashboardPainted } from '@/lib/tourEvents';

import { DashboardHeader } from '@/components/dashboard';
import { AppScrollContainer } from '@/components/layout/AppScrollContainer';

import { HeroGreeting } from '@/components/dashboard/HeroGreeting';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { QuickCheckInCard } from '@/components/dashboard/QuickCheckInCard';
import { ResumeActivityCard } from '@/components/dashboard/ResumeActivityCard';
import { PushPermissionPrompt } from '@/components/dashboard/PushPermissionPrompt';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';



import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { BetweenSessionGrid } from '@/components/dashboard/BetweenSessionGrid';
import { SavedWorkCard } from '@/components/dashboard/SavedWorkCard';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';
import { RiskFlagWarning } from '@/components/dashboard/RiskFlagWarning';
import { YourPathTodayCard } from '@/components/dashboard/YourPathTodayCard';
import { TherapistNudgeCard } from '@/components/client/TherapistNudgeCard';

import TheraPulseCard from '@/components/dashboard/TheraPulseCard';

import { TheralinkNoticeCard } from '@/components/dashboard/TheralinkNoticeCard';
import { FeatureDiscoveryCard } from '@/components/dashboard/FeatureDiscoveryCard';
import { TheraProactiveNudge } from '@/components/dashboard/TheraProactiveNudge';

// WeeklyRecapCard removed — Progress page is the single source.
import { TherapistSuggestionCard } from '@/components/dashboard/TherapistSuggestionCard';
import { useTherapistSuggestions } from '@/hooks/useTherapistSuggestions';
import { Day14RecheckModal } from '@/components/dashboard/Day14RecheckModal';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PendingInvitationsCard } from '@/components/client/PendingInvitationsCard';
import { ConnectionsCard } from '@/components/dashboard/ConnectionsCard';
import { MyTherapistCard, NextSessionPill } from '@/components/client';
import { SubscriptionSuccessModal } from '@/components/subscription';
import { AppFooter } from '@/components/layout/AppFooter';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { useDailyReflection } from '@/hooks/useDailyReflection';

/**
 * Staggered entrance so the dashboard's main sections settle into place on
 * load instead of appearing all at once — the page previously had no motion
 * anywhere, which read as static rather than a living product. Respects
 * prefers-reduced-motion (renders with no animation at all for those users).
 */
function FadeInSection({ index, children }: { index: number; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { trigger: triggerThera } = useTheraMoment();

  const { data: dashboardData, isLoading: dashboardLoading } = useDashboardData();
  // Only reserve DesktopShell's right-rail column when there's actually
  // something to put in it — an always-truthy rightRail prop would make the
  // shell mount an empty, fixed-width `<aside>` whenever the client has no
  // pending therapist suggestions (the common case).
  const { suggestions: therapistSuggestions, loading: therapistSuggestionsLoading } = useTherapistSuggestions(user?.id);
  const hasSuggestionRail = therapistSuggestionsLoading || therapistSuggestions.length > 0;
  const checkIns = dashboardData?.checkIns || [];
  const hasRiskFlag = dashboardData?.hasRiskFlag || false;
  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const lastCheckInDaysAgo = useMemo(
    () => calculateLastCheckInDaysAgo(checkIns, todayCheckedIn),
    [checkIns, todayCheckedIn]
  );

  // Auth gating + onboarding redirect
  useEffect(() => {
    if (!authLoading && !user) { navigate('/auth'); return; }
    const url = typeof window !== 'undefined' ? new URL(window.location.href) : null;
    const asClient = url?.searchParams.get('as') === 'client';
    let previewFlag = false;
    try { previewFlag = sessionStorage.getItem('therapist_preview_client') === '1'; } catch {}
    const previewing = asClient || previewFlag;
    if (!authLoading && profile && !profile.onboarding_completed && !previewing) {
      let cancelled = false;
      (async () => {
        try {
          const { data } = await supabase
            .from('therapist_applications')
            .select('status')
            .eq('user_id', user!.id)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          if (cancelled) return;
          if (data) {
            if (data.status === 'approved') navigate('/therapist');
            else navigate('/therapist-pending');
          } else {
            navigate('/onboarding');
          }
        } catch (e) {
          // A stalled/failed lookup must never leave the render gate open
          // forever — fall back to the same "no application" path.
          console.warn('therapist_applications lookup failed', e);
          if (!cancelled) navigate('/onboarding');
        }
      })();
      return () => { cancelled = true; };
    }

    // Therapist role landing on /dashboard: redirect atomically based on
    // application status. Prevents any client-dashboard flash.
    // UNLESS the therapist has explicitly chosen to preview the client
    // dashboard (via the "Client dashboard" link in TherapistLayout, which
    // sets ?as=client and a sessionStorage flag).
    if (!authLoading && profile && userRole && (userRole === 'therapist' || userRole === 'admin')) {
      const url = new URL(window.location.href);
      const asClient = url.searchParams.get('as') === 'client';
      let previewFlag = false;
      try { previewFlag = sessionStorage.getItem('therapist_preview_client') === '1'; } catch {}
      if (asClient || previewFlag) return; // allow render; do not redirect
      // Only open the console automatically on the first landing of this
      // session. After that, coming back to the dashboard (e.g. via back from
      // a feature) stays on the client screens; the console opens only from
      // its button.
      try {
        if (sessionStorage.getItem('theralink:console-auto-opened') === '1') return;
        sessionStorage.setItem('theralink:console-auto-opened', '1');
      } catch {}

      let cancelled = false;
      (async () => {
        try {
          const { data } = await supabase
            .from('therapist_applications')
            .select('status')
            .eq('user_id', user!.id)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          if (cancelled) return;
          if (data?.status === 'approved') navigate('/therapist', { replace: true });
          else if (data) navigate('/therapist-pending', { replace: true });
          else navigate('/become-therapist', { replace: true });
        } catch (e) {
          console.warn('therapist_applications lookup failed', e);
          if (!cancelled) navigate('/become-therapist', { replace: true });
        }
      })();
      return () => { cancelled = true; };
    }
  }, [user, profile, userRole, authLoading, navigate]);

  // Welcome celebration: confetti plays first when arriving straight from
  // sign-up. The app tour waits for it to settle (see AppTour).
  useEffect(() => {
    let pending = false;
    try { pending = sessionStorage.getItem('theralink_welcome_confetti') === '1'; } catch {}
    if (!pending) return;
    try { sessionStorage.removeItem('theralink_welcome_confetti'); } catch {}
    const t = setTimeout(() => {
      void import('canvas-confetti').then(({ default: confetti }) => {
        const colors = ['hsl(var(--sage))', '#b8975a', 'hsl(var(--forest))', '#f5ede8'];
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors });
        setTimeout(() => confetti({ particleCount: 50, spread: 100, origin: { y: 0.3 }, colors }), 350);
      });
    }, 250);
    return () => clearTimeout(t);
  }, []);

  // Streak milestone fireworks (kept from previous implementation)
  const { streak: currentStreak } = calculateStreakWithShield(checkIns);
  const firedStreakRef = useRef(0);
  useEffect(() => {
    if (currentStreak === 0) return;
    const milestones = [3, 7, 14, 30] as const;
    for (const m of [...milestones].reverse()) {
      if (currentStreak >= m && firedStreakRef.current < m) {
        firedStreakRef.current = m;
        triggerThera(`streak_${m}` as `streak_${typeof m}`);
        break;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStreak]);

  const handleSignOut = async () => { await signOut(); navigate('/auth'); };

  // Daily reflection — personalised to what the user is facing right now
  const { reflection: dailyReflection, loading: reflectionLoading } = useDailyReflection();


  // Prevent dashboard flash for therapist applicants while their post-auth route
  // resolves. We wait for BOTH profile and role to be known, and we also block
  // render while the therapist_applications lookup effect above is running.
  const isTherapistRole = userRole === 'therapist' || userRole === 'admin';
  const intentIsTherapist = ((profile as any)?.intent_role || '').toLowerCase() === 'therapist';
  const onboardingIncomplete = profile && !profile.onboarding_completed;

  // Therapist preview mode: allow therapists to view the client dashboard when
  // they explicitly opened it via the "Client dashboard" link in TherapistLayout.
  const therapistPreviewingClient = (() => {
    if (typeof window === 'undefined') return false;
    if (new URLSearchParams(window.location.search).get('as') === 'client') return true;
    try {
      if (sessionStorage.getItem('therapist_preview_client') === '1') return true;
      // Console already auto-opened this session: the redirect effect won't
      // fire again, so render the client screens instead of a stuck splash.
      return isTherapistRole && sessionStorage.getItem('theralink:console-auto-opened') === '1';
    } catch { return false; }
  })();

  const splashGateStuck =
    authLoading ||
    !profile ||
    userRole === null ||
    (isTherapistRole && !therapistPreviewingClient) ||
    (intentIsTherapist && !therapistPreviewingClient) ||
    (onboardingIncomplete && !therapistPreviewingClient);

  // Defense in depth: if the gate above is still open after 10s, something in
  // the auth/role/onboarding chain has stalled rather than erred (the usual
  // cause is a hung network request). Never leave the user staring at the
  // branded splash indefinitely — if even the profile never arrived, bounce
  // back to sign-in instead of spinning forever.
  useEffect(() => {
    if (!splashGateStuck) return;
    const id = setTimeout(() => {
      if (!profile) {
        console.warn('Dashboard splash gate timed out waiting on profile — returning to sign-in');
        navigate('/auth', { replace: true });
      } else {
        console.warn('Dashboard splash gate timed out past 10s with profile resolved — a role/onboarding redirect may be stuck');
      }
    }, 10000);
    return () => clearTimeout(id);
  }, [splashGateStuck, profile, navigate]);

  // Tells AppTour the splash has actually given way to real content, so its
  // first-run timer can wait for this instead of showing itself over
  // whatever's still on screen. Fires once per mount, the first time the
  // gate clears.
  useEffect(() => {
    if (splashGateStuck) return;
    markDashboardPainted('/dashboard');
  }, [splashGateStuck]);

  if (splashGateStuck) {
    return <SplashScreen />;
  }


  return (
    <div className="flex flex-col bg-background min-h-[100dvh]">
      <SubscriptionSuccessModal />


      <DashboardHeader
        userRole={userRole}
        hasOrganization={!!profile?.organization_id}
        onSignOut={handleSignOut}
        nickname={profile?.nickname}
      />

      <AppScrollContainer id="main-content" className="pt-16 lg:pt-0">
        <AddToHomeBanner />
        <DesktopShell
          rightRail={
            hasSuggestionRail ? (
              <>
                <TherapistSuggestionCard />
              </>
            ) : undefined
          }
        >
          <div className="w-full px-5 md:px-10 lg:px-0 pt-4 pb-8 md:pb-12 max-w-screen-2xl mx-auto">
            <div className="space-y-6 min-w-0">
              <PageErrorBoundary>
                <HeroGreeting nickname={profile?.nickname || null} checkIns={checkIns} loading={dashboardLoading} />
                <PrivacyNote className="mt-2" />
              </PageErrorBoundary>

              <PageErrorBoundary>
                <PushPermissionPrompt />
              </PageErrorBoundary>

              {/* TODAY — exactly one primary "what should I do" slot, plus the
                  lighter-weight quick check-in. Today's Focus used to compete
                  for attention with a standalone crisis button, a separate
                  quick check-in card, and a resume-activity card all stacked
                  above it with no indication they were related. */}
              <FadeInSection index={0}>
                <div>
                  <SectionHeader label={tCommon('dashboardPage.today', { ns: 'dashboard' })} />
                  <div className="space-y-3">
                    <PageErrorBoundary>
                      <ResumeActivityCard />
                    </PageErrorBoundary>
                    <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
                    <PageErrorBoundary>
                      <div data-tour="focus-today">
                        <YourPathTodayCard />
                      </div>
                    </PageErrorBoundary>
                    <PageErrorBoundary>
                      <div data-tour="checkin-quick">
                        <QuickCheckInCard />
                      </div>
                    </PageErrorBoundary>
                  </div>
                </div>
              </FadeInSection>

              {/* RIGHT NOW — one unified "what's going on right now" picker.
                  The crisis entry used to be a separate button floating
                  above this whole page; it's now the first, larger tile
                  inside this same grid instead of a fourth competing system. */}
              <FadeInSection index={1}>
                <PageErrorBoundary>
                  <RightNowSection />
                </PageErrorBoundary>
              </FadeInSection>

              {/* YOUR SUPPORT — everything about the therapist relationship
                  (session, connection status, notes, nudges) under one
                  heading instead of five separate unlabeled cards. The
                  section itself disappears once every card inside it has
                  reported nothing to show, rather than leaving a bare
                  "Your support" label with empty space under it. */}
              <FadeInSection index={2}>
                <YourSupportSection user={user} />
              </FadeInSection>

              {/* EXPLORE — self-directed browsing: saved work, the toolkit
                  and other between-session content, plus the lower-priority
                  notice cards that used to sit in the main stack. */}
              <FadeInSection index={3}>
                <div>
                  <SectionHeader label={tCommon('dashboardPage.explore', { ns: 'dashboard' })} />
                  <div className="space-y-3">
                    <PageErrorBoundary>
                      <div data-tour="saved-work">
                        <SavedWorkCard />
                      </div>
                    </PageErrorBoundary>
                    <PageErrorBoundary>
                      <TheraProactiveNudge />
                    </PageErrorBoundary>
                    <PageErrorBoundary>
                      <TheralinkNoticeCard />
                    </PageErrorBoundary>
                    <PageErrorBoundary>
                      <FeatureDiscoveryCard />
                    </PageErrorBoundary>
                    <PageErrorBoundary>
                      <BetweenSessionGrid hideHeader />
                    </PageErrorBoundary>
                  </div>
                </div>
              </FadeInSection>

              {/* Secondary content shown inline on viewports without the right rail (<xl) */}
              <div className="xl:hidden space-y-3">
                <PageErrorBoundary>
                  <TherapistSuggestionCard />
                </PageErrorBoundary>
              </div>

              <FadeInSection index={4}>
                <PageErrorBoundary>
                  <div className="rounded-[20px] p-6 text-center bg-surface-warm border border-card-border">
                    <p className="eyebrow mb-3 text-primary">{tCommon('dashboardPage.dailyReflection', { ns: 'dashboard' })}</p>
                    <p
                      className={`font-display italic text-xl md:text-2xl leading-snug transition-opacity ${reflectionLoading ? 'opacity-60' : 'opacity-100'}`}
                      style={{ color: 'hsl(var(--gold))' }}
                    >
                      "{dailyReflection}"
                    </p>
                  </div>
                </PageErrorBoundary>
              </FadeInSection>
            </div>
          </div>
        </DesktopShell>
        <Day14RecheckModal />
      </AppScrollContainer>


      {/* Modals & overlays */}

      <MobileBottomNav />

      <AppFooter />
      
      
    </div>
  );
}

function RightNowSection() {
  const { t } = useTranslation('dashboard');
  const [showAll, setShowAll] = useState(false);
  // "I'm spiralling" is now the crisis tile itself (showCrisisTile below),
  // so it's still excluded from the regular tile list to avoid duplicating
  // the same action twice in one grid.
  const EXCLUDE = ['spiralling'];
  const total = ((MomentsGrid as any).total as number) - EXCLUDE.length;
  const canToggle = total > 6;
  return (
    <section data-tour="right-now">
      <SectionHeader
        label={t('dashboardPage.rightNow')}
        subtitle={t('dashboardPage.rightNowSubtitle')}
        showAll={showAll}
        onToggle={() => setShowAll((v) => !v)}
        canToggle={canToggle}
      />
      <MomentsGrid hideHeader exclude={EXCLUDE} limit={showAll || !canToggle ? undefined : 6} showCrisisTile />
    </section>
  );
}

const SUPPORT_KEYS = ['session', 'invites', 'connections', 'nudge', 'therapist'] as const;
type SupportKey = (typeof SUPPORT_KEYS)[number];

/**
 * "Your support" is five independently-fetched cards that each decide for
 * themselves whether they have anything to show. Previously the section
 * header rendered unconditionally, so a user with no therapist relationship
 * at all saw a bare "YOUR SUPPORT" label followed immediately by "EXPLORE"
 * — a labelled section with nothing in it. This waits to hear from every
 * card before deciding, then hides the whole section (header included) if
 * none of them have anything to say.
 */
function YourSupportSection({ user }: { user: { id: string } | null | undefined }) {
  const { t: tCommon } = useTranslation('common');
  const [visible, setVisible] = useState<Partial<Record<SupportKey, boolean>>>({});
  const reporters = useRef<Partial<Record<SupportKey, (v: boolean) => void>>>({});
  const reporterFor = useCallback((key: SupportKey) => {
    if (!reporters.current[key]) {
      reporters.current[key] = (v: boolean) =>
        setVisible((prev) => (prev[key] === v ? prev : { ...prev, [key]: v }));
    }
    return reporters.current[key]!;
  }, []);

  // Without an account there's never anything to show here (every card
  // needs `user`), so skip waiting on reports that will never arrive.
  const relevantKeys: SupportKey[] = user
    ? [...SUPPORT_KEYS]
    : ['session', 'nudge', 'therapist'];
  const allReported = relevantKeys.every((k) => k in visible);
  const anyVisible = relevantKeys.some((k) => visible[k]);

  if (!user || (allReported && !anyVisible)) return null;

  return (
    <div>
      <SectionHeader label={tCommon('dashboardPage.yourSupport', { ns: 'dashboard' })} />
      <div className="space-y-3">
        <PageErrorBoundary>
          <NextSessionPill className="w-full" onVisibilityChange={reporterFor('session')} />
        </PageErrorBoundary>
        {user && (
          <PageErrorBoundary>
            <PendingInvitationsCard onVisibilityChange={reporterFor('invites')} />
            <ConnectionsCard onVisibilityChange={reporterFor('connections')} />
          </PageErrorBoundary>
        )}
        <PageErrorBoundary>
          <TherapistNudgeCard onVisibilityChange={reporterFor('nudge')} />
        </PageErrorBoundary>
        <PageErrorBoundary>
          <div data-tour="my-therapist">
            <MyTherapistCard onVisibilityChange={reporterFor('therapist')} />
          </div>
        </PageErrorBoundary>
      </div>
    </div>
  );
}
