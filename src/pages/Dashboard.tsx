import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, LifeBuoy } from 'lucide-react';

import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { SplashScreen } from '@/components/SplashScreen';
import { useAuth, resolvePostAuthRoute } from '@/lib/auth';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import { isPreviewingAsClient } from '@/lib/therapistPreview';
import { useDashboardData, calculateTodayCheckedIn, getTodayCheckIn, calculateLastCheckInDaysAgo } from '@/hooks/useDashboardData';
import { WeekDotsCard } from '@/components/dashboard/DashboardRail';
import { FocusHeroCard } from '@/components/dashboard/premium/FocusHeroCard';
import { isEveningHour } from '@/lib/checkInNextSteps';
import { EveningWindDownCard } from '@/components/dashboard/premium/EveningWindDownCard';
import { RightNowDeck } from '@/components/dashboard/premium/RightNowDeck';
import { FromTherapistCard } from '@/components/dashboard/premium/FromTherapistCard';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { calculateStreakWithShield } from '@/lib/streakShield';
import { useTheraMoment } from '@/components/feedback/TheraMoment';
import { markDashboardPainted } from '@/lib/tourEvents';
import { useWebMCP } from 'use-webmcp-tool';
import { runWebMCPTool } from '@/lib/webmcp-telemetry';
import { riseIn } from '@/lib/motion';

import { DashboardHeader, DesktopTopBar } from '@/components/dashboard';
import { AppScrollContainer } from '@/components/layout/AppScrollContainer';

import { HeroGreeting } from '@/components/dashboard/HeroGreeting';
import { CalmNowButton } from '@/components/calm/CalmNowButton';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { QuickCheckInCard } from '@/components/dashboard/QuickCheckInCard';
import { ResumeActivityCard } from '@/components/dashboard/ResumeActivityCard';
import { PushPermissionPrompt } from '@/components/dashboard/PushPermissionPrompt';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';



import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { BetweenSessionGrid } from '@/components/dashboard/BetweenSessionGrid';
import { NextVideoCallCard } from '@/components/communication/NextVideoCallCard';
import { WeekSnapshotCard } from '@/components/session/WeekSnapshotCard';
import { SavedWorkCard } from '@/components/dashboard/SavedWorkCard';
import { RiskFlagWarning } from '@/components/dashboard/RiskFlagWarning';
import { YourPathTodayCard } from '@/components/dashboard/YourPathTodayCard';
import { TherapistNudgeCard } from '@/components/client/TherapistNudgeCard';

import TheraPulseCard from '@/components/dashboard/TheraPulseCard';

import { HomeSideRail } from '@/components/dashboard/HomeSideRail';
import { TheralinkNoticeCard } from '@/components/dashboard/TheralinkNoticeCard';
import { FeatureDiscoveryCard } from '@/components/dashboard/FeatureDiscoveryCard';
import { TheraProactiveNudge } from '@/components/dashboard/TheraProactiveNudge';

// WeeklyRecapCard removed — Progress page is the single source.
import { TherapistSuggestionCard } from '@/components/dashboard/TherapistSuggestionCard';
import { useTherapistSuggestions } from '@/hooks/useTherapistSuggestions';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PendingInvitationsCard } from '@/components/client/PendingInvitationsCard';
import { ConnectionsCard } from '@/components/dashboard/ConnectionsCard';
import { MyTherapistCard, NextSessionPill } from '@/components/client';
import { AppFooter } from '@/components/layout/AppFooter';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';

/**
 * Staggered entrance so the dashboard's main sections settle into place on
 * load instead of appearing all at once — the page previously had no motion
 * anywhere, which read as static rather than a living product. Respects
 * prefers-reduced-motion (renders with no animation at all for those users).
 * Sourced from the shared riseIn token (lib/motion.ts) rather than hand-tuned
 * duration/easing values, with a per-index stagger offset on top.
 */
// Pop-ups that are rarely shown load after Home has painted, so they never
// hold up the first screen.
const SubscriptionSuccessModal = lazy(() =>
  import('@/components/subscription/SubscriptionSuccessModal').then((m) => ({ default: m.SubscriptionSuccessModal })),
);
const Day14RecheckModal = lazy(() =>
  import('@/components/dashboard/Day14RecheckModal').then((m) => ({ default: m.Day14RecheckModal })),
);

function FadeInSection({ index, children }: { index: number; children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <>{children}</>;
  return (
    <motion.div
      initial={riseIn.initial}
      animate={riseIn.animate}
      transition={{ ...riseIn.transition, delay: index * 0.07 }}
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
  const { status: therapistStatus, loading: therapistStatusLoading } = useTherapistApplicationStatus(user?.id);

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

  // Auth gating + status-aware redirect. /dashboard is the one major
  // destination not wrapped by the canonical resolvePostAuthRoute-based
  // guard (AuthenticatedRedirect only covers '/', '/auth', '/questionnaire')
  // — so this effect is the single place responsible for making sure a
  // pending/rejected/revoked therapist applicant, or an approved therapist
  // who hasn't opened their console yet, never gets a full ordinary client
  // dashboard render by mistake. Reuses the same shared status hook and
  // routing function everything else funnels through, rather than
  // reimplementing a weaker version of the same check here.
  useEffect(() => {
    if (!authLoading && !user) { navigate('/auth'); return; }
    if (!user || authLoading || !profile || therapistStatusLoading) return;

    if (isPreviewingAsClient(userRole)) return; // explicit "view as client" — never redirect away

    // A transient status-fetch error is treated as "not known yet" here,
    // not as a reason to bounce someone out of their own dashboard.
    const effectiveStatus =
      therapistStatus !== 'none' && therapistStatus !== 'error' ? therapistStatus : null;
    const dest = resolvePostAuthRoute({ profile, userRole, therapistApplicationStatus: effectiveStatus });
    if (dest === '/dashboard') return; // belongs here — render normally

    // Only the "already-approved therapist" destination auto-opens once per
    // session — returning to /dashboard afterward (e.g. via back) stays on
    // the client screens instead of repeatedly bouncing into the console.
    // Every other destination (pending/rejected/revoked/become-therapist/
    // onboarding) means this person has no business seeing the client
    // dashboard right now, and must redirect every time.
    navigate(dest, { replace: true });
  }, [user, profile, userRole, authLoading, therapistStatus, therapistStatusLoading, navigate]);

  // Welcome celebration: confetti plays first when arriving straight from
  // sign-up. The app tour waits for it to settle (see AppTour).
  useEffect(() => {
    let pending = false;
    try { pending = sessionStorage.getItem('theralink_welcome_confetti') === '1'; } catch {}
    if (!pending) return;
    try {
      sessionStorage.removeItem('theralink_welcome_confetti');
      // The tour waits for this moment's confetti to settle, including when
      // someone reaches home later (e.g. after Find a therapist).
      sessionStorage.setItem('theralink_confetti_fired_at', String(Date.now() + 250));
    } catch {}
    const t = setTimeout(() => {
      void import('canvas-confetti')
        .then(({ default: confetti }) => {
          const colors = ['hsl(var(--sage))', '#b8975a', 'hsl(var(--forest))', '#f5ede8'];
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors });
          setTimeout(() => confetti({ particleCount: 50, spread: 100, origin: { y: 0.3 }, colors }), 350);
        })
        .catch(() => {/* purely decorative: never surfaces to the person */});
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

  // Browser-local agent tools: read-only status plus a navigation into the
  // check-in. They only expose what this screen already shows the signed-in
  // person, and the normal UI works unchanged without WebMCP support.
  useWebMCP({
    name: 'read_today_status',
    description: 'Read the dashboard status for today: whether a check-in was done, the current streak, and days since the last check-in.',
    annotations: { readOnlyHint: true },
    execute: () => runWebMCPTool('read_today_status', () => {
      if (dashboardLoading) return 'Dashboard is still loading; try again in a moment.';
      const lines = [
        todayCheckedIn ? 'Checked in today: yes' : 'Checked in today: not yet',
        `Current streak: ${currentStreak} day${currentStreak === 1 ? '' : 's'}`,
      ];
      if (!todayCheckedIn && lastCheckInDaysAgo !== null) {
        lines.push(`Days since last check-in: ${lastCheckInDaysAgo}`);
      }
      return lines.join('\n');
    }),
  });

  useWebMCP({
    name: 'open_check_in',
    description: 'Open the check-in screen so the user can start their check-in.',
    execute: () => runWebMCPTool('open_check_in', () => {
      navigate('/check-in');
      return 'Opened the check-in screen.';
    }),
  });

  // Daily reflection — personalised to what the user is facing right now


  // Prevent dashboard flash for therapist applicants while their post-auth route
  // resolves. We wait for BOTH profile and role to be known, and we also block
  // render while the therapist_applications lookup effect above is running.
  const isTherapistRole = userRole === 'therapist' || userRole === 'admin';
  const intentIsTherapist = ((profile as any)?.intent_role || '').toLowerCase() === 'therapist';
  const onboardingIncomplete = profile && !profile.onboarding_completed;

  // Therapist preview mode: allow therapists to view the client dashboard when
  // they explicitly opened it via the "Client dashboard" link in TherapistLayout
  // (or because the console already auto-opened once this session, so the
  // redirect effect won't fire again and the client screens should render
  // instead of a stuck splash).
  const therapistPreviewingClient = isPreviewingAsClient(userRole);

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
      <Suspense fallback={null}>
        <SubscriptionSuccessModal />
      </Suspense>


      <DashboardHeader
        userRole={userRole}
        hasOrganization={!!profile?.organization_id}
        onSignOut={handleSignOut}
        nickname={profile?.nickname}
      />

      <AppScrollContainer id="main-content" className="pt-16 md:pt-0">
        <AddToHomeBanner />
        <DesktopShell>
          <PageContainer size="console" insetFromShell className="pt-2 pb-28 md:pb-12">
            <div className="min-w-0">
              <DesktopTopBar nickname={profile?.nickname} userRole={userRole} />

              {/* Greeting + the two one-tap actions, like an app home screen. */}
              <PageErrorBoundary>
                <HeroGreeting nickname={profile?.nickname || null} checkIns={checkIns} loading={dashboardLoading} />
                <PrivacyNote className="mt-1 px-1" />
              </PageErrorBoundary>
              {/* The two actions people need most, sized for a thumb. */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-md">
                <button
                  type="button"
                  onClick={() => document.getElementById('quick-check-in')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-[15px] font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  {tCommon('dashboardPage.checkInPill', { ns: 'dashboard', defaultValue: 'Check in' })}
                </button>
                <Link
                  to="/get-help"
                  data-tour="nav-get-help"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-card-border bg-card px-3 text-[14px] sm:text-[15px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LifeBuoy className="h-5 w-5 text-primary" aria-hidden="true" />
                  {tCommon('nav.getSupportNow', 'Get support now')}
                </Link>
              </div>
              <p className="mt-2 px-1 text-xs leading-relaxed text-muted-foreground">
                {tCommon('dashboardPage.notEmergency', { ns: 'dashboard', defaultValue: 'Theralink isn’t monitored and isn’t an emergency service. If you’re in danger, call your local emergency number.' })}
              </p>

              <div className="mt-4 space-y-3 empty:hidden">
                {!isTherapistRole && (
                  <PageErrorBoundary>
                    <PushPermissionPrompt />
                  </PageErrorBoundary>
                )}
                <PageErrorBoundary>
                  <ResumeActivityCard />
                </PageErrorBoundary>
                <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
              </div>

              {/* Phone: one column, care first. Tablet and computer: your day on the left, your care on the right. */}
              <div className="mt-6 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(260px,300px)] lg:grid-cols-[minmax(0,1fr)_340px] md:gap-6 md:grid-rows-[auto_1fr] md:items-start">
                {/* YOUR CARE: next appointment + what the therapist asked */}
                <section
                  className="min-w-0 space-y-4 empty:hidden md:col-start-2 md:row-start-1"
                  aria-label={tCommon('dashboardPage.yourCare', { ns: 'dashboard', defaultValue: 'Your care' })}
                >
                  <NextVideoCallCard />
                  <PageErrorBoundary>
                    <FromTherapistCard />
                  </PageErrorBoundary>
                  {hasSuggestionRail && (
                    <PageErrorBoundary>
                      <TherapistSuggestionCard />
                    </PageErrorBoundary>
                  )}
                </section>

                {/* YOUR DAY */}
                <div className="min-w-0 space-y-5 md:col-start-1 md:row-start-1 md:row-span-2">
                  <PageErrorBoundary>
                    {isEveningHour(new Date().getHours()) ? (
                      <EveningWindDownCard userId={user?.id} nickname={profile?.nickname} todayCheckIn={getTodayCheckIn(checkIns)} />
                    ) : (
                      <FocusHeroCard onShowSteps={() => document.getElementById('todays-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
                    )}
                  </PageErrorBoundary>

                  <CalmNowButton />

                  <FadeInSection index={1}>
                    <div id="quick-check-in" data-tour="checkin-quick" className="scroll-mt-24">
                      <PageErrorBoundary>
                        <QuickCheckInCard />
                      </PageErrorBoundary>
                    </div>
                  </FadeInSection>

                  <FadeInSection index={2}>
                    <div id="todays-steps" className="scroll-mt-24">
                      <PageErrorBoundary>
                        <YourPathTodayCard />
                      </PageErrorBoundary>
                    </div>
                  </FadeInSection>

                  <FadeInSection index={3}>
                    <PageErrorBoundary>
                      <RightNowDeck />
                    </PageErrorBoundary>
                  </FadeInSection>
                </div>

                {/* THIS WEEK + saved work */}
                <div className="min-w-0 space-y-4 md:col-start-2 md:row-start-2">
                  <YourSupportSection user={user} />
                  <WeekDotsCard checkIns={checkIns} loading={dashboardLoading} />
                  <PageErrorBoundary><WeekSnapshotCard /></PageErrorBoundary>
                  <PageErrorBoundary>
                    <div data-tour="saved-work">
                      <SavedWorkCard />
                    </div>
                  </PageErrorBoundary>
                  <div className="hidden lg:block">
                    <HomeSideRail nickname={profile?.nickname} />
                  </div>
                </div>
              </div>

              {/* EXPLORE — quieter, at the end of the page. */}
              <FadeInSection index={4}>
                <div className="mt-8">
                  <SectionHeader label={tCommon('dashboardPage.explore', { ns: 'dashboard' })} />
                  <div className="space-y-3">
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
                    <button
                      type="button"
                      onClick={() => navigate('/support')}
                      className="w-full text-left text-sm text-muted-foreground hover:text-foreground underline-offset-2 hover:underline px-1"
                    >
                      {tCommon('dashboardPage.notSureWhatMightHelp', { ns: 'dashboard', defaultValue: 'Not sure what might help right now?' })}
                    </button>
                  </div>
                </div>
              </FadeInSection>
            </div>
          </PageContainer>
        </DesktopShell>
        <Suspense fallback={null}>
          <Day14RecheckModal />
        </Suspense>
      </AppScrollContainer>


      {/* Modals & overlays */}

      <MobileBottomNav />

      <AppFooter />
      
      
    </div>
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

  // Hoisted out of JSX so the lazy-ref-cache read/write in reporterFor (a
  // React-documented pattern: https://react.dev/reference/react/useRef#avoiding-recreating-the-ref-contents)
  // has a single-line call site the lint rule's suppression can target,
  // instead of being buried inside 5 JSX attribute expressions.
  // eslint-disable-next-line react-hooks/refs -- lazy ref-cache initialization; the created closure is referentially pure (always closes over the same stable setVisible), matching React's documented exception for this pattern
  const sessionReporter = reporterFor('session');
  // eslint-disable-next-line react-hooks/refs -- lazy ref-cache initialization; the created closure is referentially pure (always closes over the same stable setVisible), matching React's documented exception for this pattern
  const invitesReporter = reporterFor('invites');
  // eslint-disable-next-line react-hooks/refs -- lazy ref-cache initialization; the created closure is referentially pure (always closes over the same stable setVisible), matching React's documented exception for this pattern
  const connectionsReporter = reporterFor('connections');
  // eslint-disable-next-line react-hooks/refs -- lazy ref-cache initialization; the created closure is referentially pure (always closes over the same stable setVisible), matching React's documented exception for this pattern
  const nudgeReporter = reporterFor('nudge');
  // eslint-disable-next-line react-hooks/refs -- lazy ref-cache initialization; the created closure is referentially pure (always closes over the same stable setVisible), matching React's documented exception for this pattern
  const therapistReporter = reporterFor('therapist');

  return (
    <div>
      <SectionHeader label={tCommon('dashboardPage.yourSupport', { ns: 'dashboard' })} />
      <div className="space-y-3">
        <PageErrorBoundary>
          <NextSessionPill className="w-full" onVisibilityChange={sessionReporter} />
        </PageErrorBoundary>
        {user && (
          <PageErrorBoundary>
            <PendingInvitationsCard onVisibilityChange={invitesReporter} />
            <ConnectionsCard onVisibilityChange={connectionsReporter} />
          </PageErrorBoundary>
        )}
        <PageErrorBoundary>
          <TherapistNudgeCard onVisibilityChange={nudgeReporter} />
        </PageErrorBoundary>
        <PageErrorBoundary>
          <div data-tour="my-therapist">
            <MyTherapistCard onVisibilityChange={therapistReporter} />
          </div>
        </PageErrorBoundary>
      </div>
    </div>
  );
}
