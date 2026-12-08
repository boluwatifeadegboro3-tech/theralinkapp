import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, LifeBuoy, ChevronRight, UserRound } from 'lucide-react';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';

import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { SplashScreen } from '@/components/SplashScreen';
import { useAuth, resolvePostAuthRoute } from '@/lib/auth';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import { isPreviewingAsClient } from '@/lib/therapistPreview';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo } from '@/hooks/useDashboardData';
import { RightNowDeck } from '@/components/dashboard/premium/RightNowDeck';
import { LetItOutCard, CheckInPromptCard } from '@/components/dashboard/LetItOutCard';
import { YesterdayStepCheck } from '@/components/dashboard/YesterdayStepCheck';
import { WelcomeFirstStepCard } from '@/components/dashboard/WelcomeFirstStepCard';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { markDashboardPainted } from '@/lib/tourEvents';
import { useWebMCP } from 'use-webmcp-tool';
import { runWebMCPTool } from '@/lib/webmcp-telemetry';
import { riseIn } from '@/lib/motion';

import { DashboardHeader, DesktopTopBar } from '@/components/dashboard';
import { AppScrollContainer } from '@/components/layout/AppScrollContainer';

import { HeroGreeting } from '@/components/dashboard/HeroGreeting';
import { PrivacyNote } from '@/components/common/PrivacyNote';
import { ResumeActivityCard } from '@/components/dashboard/ResumeActivityCard';
import { PushPermissionPrompt } from '@/components/dashboard/PushPermissionPrompt';
import { AddToHomeBanner } from '@/components/pwa/AddToHomeBanner';



import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { NextVideoCallCard } from '@/components/communication/NextVideoCallCard';
import { RiskFlagWarning } from '@/components/dashboard/RiskFlagWarning';
import { YourPathTodayCard } from '@/components/dashboard/YourPathTodayCard';
import { TherapistNudgeCard } from '@/components/client/TherapistNudgeCard';

import TheraPulseCard from '@/components/dashboard/TheraPulseCard';


// WeeklyRecapCard removed — Progress page is the single source.
import { TherapistSuggestionCard } from '@/components/dashboard/TherapistSuggestionCard';
import { useTherapistSuggestions } from '@/hooks/useTherapistSuggestions';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { PendingInvitationsCard } from '@/components/client/PendingInvitationsCard';
import { ConnectionsCard } from '@/components/dashboard/ConnectionsCard';
import { MyTherapistCard, NextSessionPill } from '@/components/client';
import { FromYourTherapistCard } from '@/components/client/FromYourTherapistCard';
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

/** Set once the sign-up welcome has been picked up on this page load. */
let welcomeSeenThisLoad = false;

export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { status: therapistStatus, loading: therapistStatusLoading } = useTherapistApplicationStatus(user?.id);

  const { data: dashboardData, isLoading: dashboardLoading } = useDashboardData();
  // Only reserve DesktopShell's right-rail column when there's actually
  // something to put in it — an always-truthy rightRail prop would make the
  // shell mount an empty, fixed-width `<aside>` whenever the client has no
  // pending therapist suggestions (the common case).
  const { suggestions: therapistSuggestions, loading: therapistSuggestionsLoading } = useTherapistSuggestions(user?.id);
  const hasSuggestionRail = therapistSuggestionsLoading || therapistSuggestions.length > 0;
  const { hasTherapist, loading: therapistLinkLoading } = useLinkedTherapist();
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

  // First arrival from sign-up: show what was made from their answers. Read
  // once, before the effect below clears the flag.
  const [justJoined, setJustJoined] = useState(() => {
    if (welcomeSeenThisLoad) return true;
    try { return sessionStorage.getItem('theralink_welcome_confetti') === '1'; } catch { return false; }
  });

  // Arriving straight from sign-up: no confetti (many people sign up on a hard
  // day), but the flags still tell AppTour when home first appeared.
  useEffect(() => {
    let pending = false;
    try { pending = sessionStorage.getItem('theralink_welcome_confetti') === '1'; } catch {}
    if (!pending) return;
    // Home can mount more than once on arrival (account checks, lazy
    // loading). Remember the welcome for this page load so a remount after
    // the flag is cleared still shows it.
    welcomeSeenThisLoad = true;
    try {
      sessionStorage.removeItem('theralink_welcome_confetti');
      // The tour waits for this moment's confetti to settle, including when
      // someone reaches home later (e.g. after Find a therapist).
      sessionStorage.setItem('theralink_confetti_fired_at', String(Date.now() + 250));
    } catch {}
  }, []);


  const handleSignOut = async () => { await signOut(); navigate('/auth'); };

  // Browser-local agent tools: read-only status plus a navigation into the
  // check-in. They only expose what this screen already shows the signed-in
  // person, and the normal UI works unchanged without WebMCP support.
  useWebMCP({
    name: 'read_today_status',
    description: 'Read the dashboard status for today: whether a check-in was done and days since the last check-in.',
    annotations: { readOnlyHint: true },
    execute: () => runWebMCPTool('read_today_status', () => {
      if (dashboardLoading) return 'Dashboard is still loading; try again in a moment.';
      const lines = [
        todayCheckedIn ? 'Checked in today: yes' : 'Checked in today: not yet',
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
          <PageContainer size="console" insetFromShell className="pt-2 pb-28 md:pb-12 2xl:max-w-[1520px]">
            <div className="min-w-0">
              <DesktopTopBar nickname={profile?.nickname} userRole={userRole} />

              {/* Greeting, then the two things anyone carrying something can do right away. */}
              <PageErrorBoundary>
                <HeroGreeting nickname={profile?.nickname || null} checkIns={checkIns} loading={dashboardLoading} />
                <PrivacyNote className="mt-3 px-1" />
              </PageErrorBoundary>
              <FadeInSection index={0}>
                <div className="mt-5">
                  <PageErrorBoundary>
                    <LetItOutCard />
                  </PageErrorBoundary>
                </div>
              </FadeInSection>

              <div className="mt-4 space-y-3 empty:hidden">
                {/* Push matters for therapist messages and homework, so it's only asked for then. */}
                {!isTherapistRole && hasTherapist && (
                  <PageErrorBoundary>
                    <PushPermissionPrompt />
                  </PageErrorBoundary>
                )}
                <PageErrorBoundary>
                  <ResumeActivityCard />
                </PageErrorBoundary>
                <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
              </div>

              <div className="mt-6 space-y-6 xl:space-y-8">
                {/* YOUR DAY: the therapist's work first (when connected), then one
                    check-in prompt until it's done, then today's steps. */}
                <div className="min-w-0 grid gap-5">
                  {hasTherapist && (
                    <PageErrorBoundary>
                      <FromYourTherapistCard />
                    </PageErrorBoundary>
                  )}
                  {justJoined && (
                    <WelcomeFirstStepCard
                      nickname={profile?.nickname}
                      onShowSteps={() => { document.getElementById('todays-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); welcomeSeenThisLoad = false; setJustJoined(false); }}
                      onDismiss={() => { welcomeSeenThisLoad = false; setJustJoined(false); }}
                    />
                  )}
                  <PageErrorBoundary>
                    <YesterdayStepCheck />
                  </PageErrorBoundary>
                  {!dashboardLoading && !todayCheckedIn && (
                    <FadeInSection index={1}>
                      <CheckInPromptCard />
                    </FadeInSection>
                  )}
                  <FadeInSection index={2}>
                    <div id="todays-steps" data-tour="focus-today" className="scroll-mt-24">
                      <PageErrorBoundary>
                        <YourPathTodayCard />
                      </PageErrorBoundary>
                    </div>
                  </FadeInSection>
                </div>

                {/* YOUR CARE, then the feelings grid for later moments. */}
                <FadeInSection index={3}>
                <div className="min-w-0 flex flex-col gap-4">
                  {hasTherapist ? (
                    <section className="space-y-4" aria-label={tCommon('dashboardPage.yourCare', { ns: 'dashboard', defaultValue: 'Your care' })}>
                      <NextVideoCallCard />
                      {hasSuggestionRail && (
                        <PageErrorBoundary>
                          <TherapistSuggestionCard />
                        </PageErrorBoundary>
                      )}
                    </section>
                  ) : null}
                  <YourSupportSection user={user} />
                  <div className="min-w-0 w-full">
                    <PageErrorBoundary>
                      <RightNowDeck />
                    </PageErrorBoundary>
                  </div>
                  {!hasTherapist && !therapistLinkLoading && (
                    <Link
                      to="/find-support"
                      className="flex items-center gap-3 rounded-2xl border border-card-border bg-card px-4 py-3 text-[14px] text-foreground tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Heart className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{tCommon('dashboardPage.findTherapistTitle', { ns: 'dashboard', defaultValue: 'Want support from a therapist?' })}</span>
                        <span className="block text-xs text-muted-foreground">{tCommon('dashboardPage.findTherapistHint', { ns: 'dashboard', defaultValue: 'Find a therapist, or connect with yours using their code.' })}</span>
                      </span>
                    </Link>
                  )}
                </div>
                </FadeInSection>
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
      {visible.therapist && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/your-support" className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><LifeBuoy className="h-5 w-5" aria-hidden="true" /></span>
            <span className="flex-1"><span className="block text-sm font-semibold text-foreground">Your support</span><span className="block text-xs text-muted-foreground">Sessions, invitations and connections</span></span>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
          </Link>
          <Link to="/my-therapist" className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserRound className="h-5 w-5" aria-hidden="true" /></span>
            <span className="flex-1"><span className="block text-sm font-semibold text-foreground">My therapist</span><span className="block text-xs text-muted-foreground">Messages, work from your therapist, session prep</span></span>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
          </Link>
        </div>
      )}
      <div className={visible.therapist ? 'hidden' : 'space-y-3'}>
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
