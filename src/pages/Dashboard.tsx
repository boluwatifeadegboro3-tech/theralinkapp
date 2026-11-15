import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { SplashScreen } from '@/components/SplashScreen';
import { useAuth, resolvePostAuthRoute } from '@/lib/auth';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import { isPreviewingAsClient } from '@/lib/therapistPreview';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo } from '@/hooks/useDashboardData';
import { WeekDotsCard } from '@/components/dashboard/DashboardRail';
import homeValley from '@/assets/home-valley.webp';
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
    if (dest === '/therapist') {
      try {
        if (sessionStorage.getItem('theralink:console-auto-opened') === '1') return;
        sessionStorage.setItem('theralink:console-auto-opened', '1');
      } catch {}
    }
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

      <AppScrollContainer id="main-content" className="pt-16 lg:pt-0">
        <AddToHomeBanner />
        <DesktopShell
          rightRail={<div className="space-y-4"><HomeSideRail nickname={profile?.nickname} />{hasSuggestionRail && <TherapistSuggestionCard />}</div>}
        >
          <PageContainer size="default" insetFromShell className="pt-4 pb-8 md:pb-12">
            <div className="space-y-6 min-w-0">
              <DesktopTopBar nickname={profile?.nickname} userRole={userRole} />
              <PageErrorBoundary>
                <HeroGreeting nickname={profile?.nickname || null} checkIns={checkIns} loading={dashboardLoading} />
                <PrivacyNote className="mt-2" />
              </PageErrorBoundary>

              {/* Phone-only calm photo banner, as in the approved phone design. */}
              <div className="relative overflow-hidden rounded-3xl">
                <img src={homeValley} alt="" width={900} height={480} loading="eager" decoding="async" fetchPriority="high" className="h-36 lg:h-52 w-full object-cover bg-muted" />
                <div className="absolute inset-0 bg-gradient-to-r from-forest/75 via-forest/35 to-transparent" aria-hidden="true" />
                <p className="absolute inset-y-0 left-0 flex max-w-[70%] items-center px-5 font-display text-xl lg:text-3xl leading-snug text-forest-foreground">
                  {tCommon('dashboardPage.bannerLine', { ns: 'dashboard', defaultValue: 'A healthier mind is a kinder tomorrow.' })}
                </p>
              </div>

              {/* Reminders are a client-only choice; therapists previewing the
                  client dashboard should never be asked to turn them on. */}
              {!isTherapistRole && (
                <PageErrorBoundary>
                  <PushPermissionPrompt />
                </PageErrorBoundary>
              )}

              {/* TODAY — exactly one primary "what should I do" slot, plus the
                  lighter-weight quick check-in. Today's Focus used to compete
                  for attention with a standalone crisis button, a separate
                  quick check-in card, and a resume-activity card all stacked
                  above it with no indication they were related. */}
              <FadeInSection index={0}>
                <div>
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
                  </div>
                </div>
              </FadeInSection>

              {/* Quiet pair under Today's Focus: how are you right now, and this week. */}
              <FadeInSection index={1}>
                <div className="grid gap-4 xl:grid-cols-2">
                  <PageErrorBoundary>
                    <div data-tour="checkin-quick" className="h-full">
                      <QuickCheckInCard />
                    </div>
                  </PageErrorBoundary>
                  <PageErrorBoundary>
                    <div className="rounded-2xl border border-border/70 bg-card p-4 md:p-5">
                      <RightNowSection />
                    </div>
                  </PageErrorBoundary>
                </div>
              </FadeInSection>

              <FadeInSection index={2}>
                <div className="grid gap-4 md:grid-cols-2">
                  <WeekDotsCard checkIns={checkIns} loading={dashboardLoading} />
                  <PageErrorBoundary>
                    <div data-tour="saved-work" className="h-full">
                      <SavedWorkCard />
                    </div>
                  </PageErrorBoundary>
                </div>
              </FadeInSection>

              {/* YOUR SUPPORT — everything about the therapist relationship
                  (session, connection status, notes, nudges) under one
                  heading instead of five separate unlabeled cards. The
                  section itself disappears once every card inside it has
                  reported nothing to show, rather than leaving a bare
                  "Your support" label with empty space under it. */}
              <FadeInSection index={3}>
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

              {/* Secondary content shown inline on viewports without the right rail (<xl) */}
              <div className="xl:hidden space-y-3">
                <PageErrorBoundary>
                  <TherapistSuggestionCard />
                </PageErrorBoundary>
              </div>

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
