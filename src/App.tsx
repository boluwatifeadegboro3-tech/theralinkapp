import { Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Outlet, Navigate, useLocation, useNavigate } from "react-router-dom";
import { SAVED_NAV_EVENT } from "@/lib/notifySaved";
import { ThemeProvider } from "next-themes";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { SkipLink } from "@/components/SkipLink";
import { SplashScreen, markInAppNavigation } from "@/components/SplashScreen";
import { recordRoute } from "@/lib/lastNonMomentRoute";
import { RouteTransitionFallback } from "@/components/RouteTransitionFallback";
import { NavigationTracker } from "@/components/navigation/NavigationTracker";
import { ResumeCheckInBanner } from "@/components/checkin/ResumeCheckInBanner";
import { AppTour } from "@/components/onboarding/AppTour";
import { AuthenticatedRedirect } from "@/components/auth/AuthenticatedRedirect";
import { RequireTherapist } from "@/components/auth/RequireTherapist";
import { ClientPageRedirect } from '@/components/navigation/ClientPageRedirect';
import { RequireOnboarding } from "@/components/auth/RequireOnboarding";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { PausedGate } from "@/components/layout/PausedGate";
import { useIsScrolling } from "@/hooks/useIsScrolling";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { loadAllEnglish } from "@/i18n";


// Eagerly load only the landing page — everything else is route-split
const FIRST_SCREEN = { firstScreenTextOnly: true };
const Landing = lazyWithRetry(() => import("./pages/Landing"), FIRST_SCREEN);
const Auth = lazyWithRetry(() => import("./pages/Auth"), FIRST_SCREEN);
const ResetPassword = lazyWithRetry(() => import("./pages/ResetPassword"));
const Onboarding = lazyWithRetry(() => import("./pages/Onboarding"));
const RoleSelect = lazyWithRetry(() => import("./pages/RoleSelect"));
const TherapistOnboarding = lazyWithRetry(() => import("./pages/TherapistOnboarding"));

// Core authenticated pages
const Dashboard = lazyWithRetry(() => import("./pages/Dashboard"));
const CheckIn = lazyWithRetry(() => import("./pages/CheckInFlow"));
const WeeklyCheckUp = lazyWithRetry(() => import("./pages/WeeklyCheckUp"));
const Progress = lazyWithRetry(() => import("./pages/Progress"));
const GetHelp = lazyWithRetry(() => import("./pages/GetHelp"), FIRST_SCREEN);
const Profile = lazyWithRetry(() => import("./pages/Profile"));
const History = lazyWithRetry(() => import("./pages/History"));
const FocusSteps = lazyWithRetry(() => import("./pages/FocusSteps"));
const FocusAction = lazyWithRetry(() => import("./pages/FocusAction"));
const Toolkit = lazyWithRetry(() => import("./pages/Toolkit"));
const ToolkitNeeds = lazyWithRetry(() => import("./pages/ToolkitNeeds"));
const ToolkitNeedsStart = lazyWithRetry(() => import("./pages/ToolkitNeeds").then((m) => ({ default: m.ToolkitNeedsStart })));
const SupportChat = lazyWithRetry(() => import("./pages/SupportChat"));

const EmergencyCalm = lazyWithRetry(() => import("./pages/EmergencyCalm"), FIRST_SCREEN);
const MomentOverwhelmed = lazyWithRetry(() => import("./pages/moments/Overwhelmed"));
const MomentGround = lazyWithRetry(() => import("./pages/moments/Ground"));
const MomentFarAway = lazyWithRetry(() => import("./pages/moments/FarAway"));
const MomentAnger = lazyWithRetry(() => import("./pages/moments/Anger"));
const MomentGrief = lazyWithRetry(() => import("./pages/moments/Grief"));
const MomentCantSleep = lazyWithRetry(() => import("./pages/moments/CantSleep"));
const MomentSwitchOffWork = lazyWithRetry(() => import("./pages/moments/SwitchOffWork"));
const MomentAboutToSnap = lazyWithRetry(() => import("./pages/moments/AboutToSnap"));
const MomentWaitingForNews = lazyWithRetry(() => import("./pages/moments/WaitingForNews"));
const MomentBadDream = lazyWithRetry(() => import("./pages/moments/BadDream"));
const MomentNumb = lazyWithRetry(() => import("./pages/moments/Numb"));
const MomentAnxious = lazyWithRetry(() => import("./pages/moments/Anxious"));
const MomentOverthinking = lazyWithRetry(() => import("./pages/moments/Overthinking"));
const MomentLow = lazyWithRetry(() => import("./pages/moments/Low"));
const MomentLonely = lazyWithRetry(() => import("./pages/moments/Lonely"));
const MomentPanicky = lazyWithRetry(() => import("./pages/moments/Panicky"));
const MomentRacingHeart = lazyWithRetry(() => import("./pages/moments/RacingHeart"));
const MomentRestless = lazyWithRetry(() => import("./pages/moments/Restless"));
const MomentCustom = lazyWithRetry(() => import("./pages/moments/CustomMoment"));
const MomentAshamed = lazyWithRetry(() => import("./pages/moments/extraMoments").then((m) => ({ default: m.AshamedMoment })));
const MomentHeartbreak = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.HeartbreakMoment })));
const MomentJealous = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.JealousMoment })));
const MomentNoReply = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.NoReplyMoment })));
const MomentHomesick = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.HomesickMoment })));
const MomentExamNerves = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.ExamNervesMoment })));
const MomentAfterArgument = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.AfterArgumentMoment })));
const MomentTearful = lazyWithRetry(() => import("./pages/moments/extraMoments").then((m) => ({ default: m.TearfulMoment })));
const MomentDreading = lazyWithRetry(() => import("./pages/moments/extraMoments").then((m) => ({ default: m.DreadingMoment })));
const MomentPressure = lazyWithRetry(() => import("./pages/moments/pressureMoments").then((m) => ({ default: m.PressureMoment })));
const MomentGuilty = lazyWithRetry(() => import("./pages/moments/extraMoments").then((m) => ({ default: m.GuiltyMoment })));
const MomentWorstBestLikely = lazyWithRetry(() => import("./pages/moments/resetMoments").then((m) => ({ default: m.WorstBestLikelyMoment })));
const MomentMessageMyEx = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.MessageMyExMoment })));
const MomentThinkingAboutThem = lazyWithRetry(() => import("./pages/moments/reliefMoments").then((m) => ({ default: m.ThinkingAboutThemMoment })));
const MomentSelfDoubt = lazyWithRetry(() => import("./pages/moments/SelfDoubt"));
const MomentSensoryOverload = lazyWithRetry(() => import("./pages/moments/SensoryOverload"));
const Tracks = lazyWithRetry(() => import("./pages/Tracks"));

// Lazy load infrequently visited pages
const Circles = lazyWithRetry(() => import("./pages/Circles"));
const Moderator = lazyWithRetry(() => import("./pages/Moderator"));
const Admin = lazyWithRetry(() => import("./pages/Admin"));
const NotFound = lazyWithRetry(() => import("./pages/NotFound"), FIRST_SCREEN);
const FocusAreas = lazyWithRetry(() => import("./pages/FocusAreas"));
const AITransparency = lazyWithRetry(() => import("./pages/AITransparency"));
const Memory = lazyWithRetry(() => import("./pages/Memory"));
const Therapist = lazyWithRetry(() => import("./pages/Therapist"));
const TherapistWelcome = lazyWithRetry(() => import("./pages/TherapistWelcome"));
const Assessment = lazyWithRetry(() => import("./pages/Assessment"));
const SessionRoom = lazyWithRetry(() => import("./pages/SessionRoom"));
const Enterprise = lazyWithRetry(() => import("./pages/Enterprise"));
const EnterpriseSetup = lazyWithRetry(() => import("./pages/EnterpriseSetup"));
const OrganisationsLanding = lazyWithRetry(() => import("./pages/OrganisationsLanding"));
const TherapistProfilePage = lazyWithRetry(() => import("./pages/TherapistProfilePage"));
const BecomeTherapist = lazyWithRetry(() => import("./pages/BecomeTherapist"));
const TherapistPending = lazyWithRetry(() => import("./pages/TherapistPending"));
const AppGuide = lazyWithRetry(() => import("./pages/AppGuide"));
const PrivacyPolicy = lazyWithRetry(() => import("./pages/PrivacyPolicy"));
const Unsubscribe = lazyWithRetry(() => import("./pages/Unsubscribe"));
const EmailUnsubscribe = lazyWithRetry(() => import("./pages/EmailUnsubscribe"));
const Terms = lazyWithRetry(() => import("./pages/Terms"));
const MyTherapist = lazyWithRetry(() => import("./pages/MyTherapist"));
const YourSupport = lazyWithRetry(() => import("./pages/YourSupport"));
const ClientSharingAgreement = lazyWithRetry(() => import("./pages/ClientSharingAgreement"));
const ClientIntakeForm = lazyWithRetry(() => import("./pages/ClientIntakeForm"));
const JournalNewEntry = lazyWithRetry(() => import("./pages/JournalNewEntry"));
const JournalEntryPage = lazyWithRetry(() => import("./pages/JournalEntryPage"));
const Contact = lazyWithRetry(() => import("./pages/Contact"));
const TryItNow = lazyWithRetry(() => import("./pages/TryItNow"));
const SupportTickets = lazyWithRetry(() => import("./pages/SupportTickets"));
const JoinTherapist = lazyWithRetry(() => import("./pages/JoinTherapist"));
const JoinTherapistInvite = lazyWithRetry(() => import("./pages/JoinTherapistInvite"));
const Invitation = lazyWithRetry(() => import("./pages/Invitation"));
const Invitations = lazyWithRetry(() => import("./pages/Invitations"));
const DataProcessingAgreement = lazyWithRetry(() => import("./pages/DataProcessingAgreement"));
const SafeguardingPolicy = lazyWithRetry(() => import("./pages/SafeguardingPolicy"));
const TherapistAgreement = lazyWithRetry(() => import("./pages/TherapistAgreement"));
const AcceptableUsePolicy = lazyWithRetry(() => import("./pages/AcceptableUsePolicy"));
const Founder = lazyWithRetry(() => import("./pages/Founder"));
const Trust = lazyWithRetry(() => import("./pages/Trust"));
const OfficialTheralink = lazyWithRetry(() => import("./pages/OfficialTheralink"));
const SecurityPrivacy = lazyWithRetry(() => import("./pages/SecurityPrivacy"));
const ClinicalEvidence = lazyWithRetry(() => import("./pages/ClinicalEvidence"));
const MentalHealthApp = lazyWithRetry(() => import("./pages/MentalHealthApp"), FIRST_SCREEN);
const MentalHealthHub = lazyWithRetry(() => import("./pages/MentalHealthHub"), FIRST_SCREEN);
const SecurityFAQ = lazyWithRetry(() => import("./pages/SecurityFAQ"));
const IncidentResponse = lazyWithRetry(() => import("./pages/IncidentResponse"));
const ResponsibleDisclosure = lazyWithRetry(() => import("./pages/ResponsibleDisclosure"));
const DPIA = lazyWithRetry(() => import("./pages/DPIA"));
const Library = lazyWithRetry(() => import("./pages/Library"), FIRST_SCREEN);
const MomentsAll = lazyWithRetry(() => import("./pages/MomentsAll"));
const SmartSearch = lazyWithRetry(() => import("./pages/Search"));
const Subscription = lazyWithRetry(() => import("./pages/Subscription"));
const FindSupport = lazyWithRetry(() => import("./pages/FindSupport"));
const ColdReset = lazyWithRetry(() => import("./pages/tools/ColdReset"));
const TIPP = lazyWithRetry(() => import("./pages/tools/TIPP"));
const NameIt = lazyWithRetry(() => import("./pages/tools/NameIt"));
const Notifications = lazyWithRetry(() => import("./pages/Notifications"));
const NotificationSettingsPage = lazyWithRetry(() => import("./pages/NotificationSettingsPage"));
const PrivacySettingsPage = lazyWithRetry(() => import("./pages/PrivacySettingsPage"));

const Reflect = lazyWithRetry(() => import("./pages/Reflect"));
const OAuthCallback = lazyWithRetry(() => import("./pages/OAuthCallback"));
const OAuthConsent = lazyWithRetry(() => import("./pages/OAuthConsent"));
const Connections = lazyWithRetry(() => import("./pages/Connections"));

// Heavy AppShell — auth/subscription/toaster providers and adornments.
// Loaded lazily so the landing page doesn't ship them in the initial bundle.
import AppShell from "./components/AppShell";
import { FocusStepFinishBar } from "./components/focus/FocusStepFinishBar";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Only seen while the very first page loads, under the Theralink mark, which
// waits for `data-tl-splash` to go. Later pages keep the current screen up
// until the next one is ready (see RouteTransition).
const PageLoader = () => {
  const { t } = useTranslation('common');
  return (
    <div className="min-h-[100dvh] bg-background " role="status" data-tl-splash="quiet">
      <span className="sr-only">{t('actions.loading')}</span>
    </div>
  );
};
const InitialLoader = () => <SplashScreen />;

// Warm up the most likely next routes during browser idle time, without
// competing with the current screen. Signed-out visitors only need the
// sign-in page; signed-in people get the dashboard first, then the main
// tabs one at a time (downloading all of them at once on a phone slowed the
// first screen and the sign-in down noticeably).
/** An old address that opens somewhere else, keeping what the link carried (the way back, a focus step). */
const MovedTo = ({ path }: { path: string }) => {
  const { search } = useLocation();
  return <Navigate to={`${path}${search}`} replace />;
};

const hasStoredSession = () => {
  try {
    return Object.keys(localStorage).some((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
  } catch {
    return false;
  }
};

const useIdlePrefetch = () => {
  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const connection = (navigator as any).connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")) return;

    const queue: Array<() => Promise<unknown>> = hasStoredSession()
      ? [
          () => import("./pages/Dashboard"),
          () => import("./pages/Toolkit"),
          () => import("./pages/Progress"),
          () => import("./pages/History"),
          () => import("./pages/JournalNewEntry"),
          () => import("./pages/moments/Anxious"),
          () => import("./pages/moments/Low"),
          () => import("./pages/moments/Overwhelmed"),
          () => import("./pages/moments/CantSleep"),
          () => import("./pages/moments/Ground"),
        ]
      : [loadAllEnglish, () => import("./pages/Onboarding"), () => import("./pages/Auth"), () => import("./pages/Dashboard")];

    const runNext = () => {
      if (cancelled) return;
      const next = queue.shift();
      if (!next) return;
      next()
        .catch(() => undefined)
        .finally(() => { timers.push(window.setTimeout(runNext, 1500)); });
    };

    // A short wait first: on a weak connection, starting straight away took
    // bandwidth from the page being opened.
    timers.push(window.setTimeout(() => {
      const w = window as any;
      if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(runNext, { timeout: 5000 });
      else runNext();
    }, 3000));
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, []);
};

/**
 * The current screen stays up until the next one is ready. If that takes more
 * than a moment, a thin line along the top says the tap was heard.
 */
const NextPageLine = () => {
  const { t } = useTranslation('common');
  const { pathname } = useLocation();
  const [heading, setHeading] = useState(pathname);
  useEffect(() => router.subscribe((state) => setHeading(state.location.pathname)), []);
  if (heading === pathname) return null;
  return (
    <div role="status" className="tl-next-page" data-testid="next-page-line">
      <span className="sr-only">{t('actions.loading')}</span>
    </div>
  );
};

const RouteTransition = () => {
  const location = useLocation();
  // Once the person moves past the first screen, waits between screens are a
  // plain fade instead of the Theralink loading mark.
  const [firstPath] = useState(location.pathname);
  useEffect(() => {
    if (location.pathname !== firstPath) markInAppNavigation();
  }, [location.pathname, firstPath]);
  useEffect(() => { recordRoute(location.pathname, location.search); }, [location.pathname, location.search]);
  return (
    <div id="route-content" className="route-frame relative z-10">
      <NavigationTracker />
      {/* Suspense stays outside everything keyed by the address. React keeps the
          current screen up while the next page's file loads only when this
          boundary was already on screen; a new one per page went blank on every
          first visit. */}
      <Suspense fallback={<PageLoader />}>
        {/* Keyed by pathname and reset per route: an error in one page's
            render never takes the rest of the app (auth, query cache, the
            router itself) down with it — navigating away and back retries. */}
        <ErrorBoundary key={location.pathname}>
          {/* No route-wide opacity animation: starting a loaded page at zero
              opacity created a blank frame on every navigation. */}
          <div>
            <Outlet />
          </div>
        </ErrorBoundary>
      </Suspense>
      {(location.pathname === '/dashboard' || location.pathname === '/my-therapist') && (
        <Suspense fallback={null}><SharingChoicePrompt pathname={location.pathname} /></Suspense>
      )}
    </div>
  );
};


// Never worth an error screen: if it cannot load, nothing is shared and it asks next time.
const SharingChoicePrompt = lazyWithRetry(() => import('@/components/connection/SharingChoicePrompt')
  .then((m) => ({ default: m.SharingChoicePrompt }))
  .catch(() => ({ default: (() => null) as unknown as typeof import('@/components/connection/SharingChoicePrompt').SharingChoicePrompt })));

const SavedNavListener = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const onNav = (e: Event) => {
      const to = (e as CustomEvent<string>).detail;
      if (typeof to === 'string' && to.startsWith('/')) navigate(to);
    };
    window.addEventListener(SAVED_NAV_EVENT, onNav);
    return () => window.removeEventListener(SAVED_NAV_EVENT, onNav);
  }, [navigate]);
  return null;
};

const RootLayout = () => {
  useIdlePrefetch();
  useIsScrolling();
  return (
    // AppShell is itself lazy-loaded; without a boundary here a failed chunk
    // load (e.g. a stale cached page referencing assets from before a
    // deploy) has nowhere to go but the router's root errorElement, taking
    // down every route for every user with no retry option. Catching it
    // here instead gives the normal retry-or-go-home fallback a chance -
    // "go home" is a hard navigation, which (unlike a soft retry) actually
    // re-fetches a fresh chunk manifest and recovers.
    <ErrorBoundary boundaryLabel="root">
      <Suspense fallback={<InitialLoader />}>
        <AppShell>
          <SkipLink />
          <SavedNavListener />
          <NextPageLine />
          <RouteTransition />
          <ResumeCheckInBanner />
          {/* Mounted once at the root (not per-page) so it survives every
              route change the tour itself triggers — a step's own spotlight
              can live on any page, not just the one the tour started on. */}
          <AppTour />
          <FocusStepFinishBar />
        </AppShell>
      </Suspense>
    </ErrorBoundary>
  );
};

// Create router with v7 future flags enabled
const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      errorElement: <RouteErrorBoundary />,
      children: [
        { path: "/", element: <AuthenticatedRedirect><Landing /></AuthenticatedRedirect> },
        { path: "/auth", element: <Auth /> },
        // NOTE: /reset-password must NOT be wrapped in AuthenticatedRedirect —
        // the recovery link auto-signs the user in and the guard would send
        // them into the dashboard before they can set a new password.
        { path: "/reset-password", element: <ResetPassword /> },
        { path: "/onboarding", element: <Onboarding /> },
        { path: "/role-select", element: <RoleSelect /> },
        { path: "/therapist/onboarding", element: <TherapistOnboarding /> },
        { path: "/therapist-intake", element: <Navigate to="/therapist/onboarding" replace /> },
        { path: "/questionnaire", element: <AuthenticatedRedirect><Navigate to="/onboarding" replace /></AuthenticatedRedirect> },
        { path: "/dashboard", element: <RequireOnboarding><Dashboard /></RequireOnboarding> },
        { path: "/check-in", element: <RequireOnboarding><CheckIn /></RequireOnboarding> },
        { path: "/check-up", element: <RequireOnboarding><WeeklyCheckUp /></RequireOnboarding> },
        { path: "/tracks", element: <RequireAuth><PausedGate area="programme"><Tracks /></PausedGate></RequireAuth> },
        { path: "/circles", element: <PausedGate area="circles"><Circles /></PausedGate> },
        { path: "/get-help", element: <GetHelp /> },
        { path: "/profile", element: <RequireOnboarding><Profile /></RequireOnboarding> },
        { path: "/settings", element: <RequireOnboarding><Profile /></RequireOnboarding> },
        { path: "/moderator", element: <Moderator /> },
        { path: "/admin", element: <RequireAuth><Admin /></RequireAuth> },
        { path: "/emergency-calm", element: <EmergencyCalm /> },
        { path: "/moments", element: <RequireAuth><MomentsAll /></RequireAuth> },
        { path: "/search", element: <RequireAuth><SmartSearch /></RequireAuth> },
        { path: "/moments/spiralling", element: <MovedTo path="/moments/anxious" /> },
        { path: "/moments/overwhelmed", element: <MomentOverwhelmed /> },
        { path: "/moments/ground", element: <MomentGround /> },
        { path: "/moments/faraway", element: <MomentFarAway /> },
        { path: "/moments/anger", element: <MomentAnger /> },
        { path: "/moments/grief", element: <MomentGrief /> },
        { path: "/moments/cant-sleep", element: <MomentCantSleep /> },
        { path: "/moments/bad-dream", element: <MomentBadDream /> },
        { path: "/moments/switch-off-work", element: <MomentSwitchOffWork /> },
        { path: "/moments/about-to-snap", element: <MomentAboutToSnap /> },
        { path: "/moments/waiting-for-news", element: <MomentWaitingForNews /> },
        { path: "/moments/numb", element: <MomentNumb /> },
        { path: "/moments/anxious", element: <MomentAnxious /> },
        { path: "/moments/overthinking", element: <MomentOverthinking /> },
        { path: "/moments/low", element: <MomentLow /> },
        { path: "/moments/lonely", element: <MomentLonely /> },
        { path: "/moments/panicky", element: <MomentPanicky /> },
        { path: "/moments/racing-heart", element: <MomentRacingHeart /> },
        { path: "/moments/restless", element: <MomentRestless /> },
        { path: "/moments/custom", element: <MomentCustom /> },
        { path: "/moments/ashamed", element: <MomentAshamed /> },
        { path: "/moments/tearful", element: <MomentTearful /> },
        { path: "/moments/worst-best-likely", element: <MomentWorstBestLikely /> },
        { path: "/moments/heartbreak", element: <MomentHeartbreak /> },
        { path: "/moments/message-my-ex", element: <MomentMessageMyEx /> },
        { path: "/moments/thinking-about-them", element: <MomentThinkingAboutThem /> },
        { path: "/moments/jealous", element: <MomentJealous /> },
        { path: "/moments/no-reply", element: <MomentNoReply /> },
        { path: "/moments/homesick", element: <MomentHomesick /> },
        { path: "/moments/exam-nerves", element: <MomentExamNerves /> },
        { path: "/moments/after-argument", element: <MomentAfterArgument /> },
        { path: "/moments/fear-of-failure", element: <MomentPressure id="fear-of-failure" /> },
        { path: "/moments/saying-no", element: <MomentPressure id="saying-no" /> },
        { path: "/moments/rest-guilt", element: <MomentPressure id="rest-guilt" /> },
        { path: "/moments/feeling-stuck", element: <MomentPressure id="feeling-stuck" /> },
        { path: "/moments/starting-again", element: <MomentPressure id="starting-again" /> },
        { path: "/moments/not-enough", element: <MomentPressure id="not-enough" /> },
        { path: "/moments/disappointing-people", element: <MomentPressure id="disappointing-people" /> },
        { path: "/moments/all-or-nothing", element: <MomentPressure id="all-or-nothing" /> },
        { path: "/moments/too-hard-on-yourself", element: <MomentPressure id="too-hard-on-yourself" /> },
        { path: "/moments/overthinking-exhaustion", element: <MovedTo path="/moments/overthinking" /> },
        { path: "/moments/control-everything", element: <MomentPressure id="control-everything" /> },
        { path: "/moments/asking-for-help", element: <MomentPressure id="asking-for-help" /> },
        { path: "/moments/life-figured-out", element: <MomentPressure id="life-figured-out" /> },

        { path: "/moments/dreading", element: <MomentDreading /> },
        { path: "/moments/guilty", element: <MomentGuilty /> },
        { path: "/moments/self-doubt", element: <MomentSelfDoubt /> },
        { path: "/moments/sensory-overload", element: <MomentSensoryOverload /> },
        { path: "/moments/capture", element: <Navigate to="/journal/new" replace /> },
        { path: "/support-chat", element: <SupportChat /> },
        { path: "/thera", element: <SupportChat /> },
        { path: "/chat", element: <SupportChat /> },
        { path: "/skill-library", element: <Navigate to="/toolkit?view=practise" replace /> },
        { path: "/toolkit", element: <Toolkit /> },
        { path: "/toolkit/needs", element: <RequireAuth><ToolkitNeeds /></RequireAuth> },
        { path: "/toolkit/needs/start", element: <RequireAuth><ToolkitNeedsStart /></RequireAuth> },
        { path: "/therapist", element: <RequireTherapist><Therapist /></RequireTherapist> },
        { path: "/therapist/welcome", element: <RequireTherapist><TherapistWelcome /></RequireTherapist> },
        { path: "/therapist/demo-client", element: <Navigate to="/therapist" replace /> },
        { path: "/therapist/demo-client-experience", element: <Navigate to="/therapist" replace /> },
        { path: "/therapist/client/:clientId", element: <RequireTherapist><ClientPageRedirect /></RequireTherapist> },
        { path: "/session/:sessionId", element: <RequireAuth><SessionRoom /></RequireAuth> },
        { path: "/therapists", element: <PausedGate area="find-therapist"><FindSupport /></PausedGate> },
        { path: "/therapists/:id", element: <TherapistProfilePage /> },
        { path: "/become-therapist", element: <BecomeTherapist /> },
        { path: "/therapist-signup", element: <Navigate to="/therapist/onboarding" replace /> },
        { path: "/therapist-pending", element: <TherapistPending /> },
        { path: "/organisations", element: <OrganisationsLanding /> },
        { path: "/enterprise", element: <PausedGate area="organisations"><Enterprise /></PausedGate> },
        { path: "/enterprise/setup", element: <PausedGate area="organisations"><EnterpriseSetup /></PausedGate> },
        { path: "/assessment/:type", element: <RequireAuth><Assessment /></RequireAuth> },
        { path: "/assessment", element: <RequireAuth><Assessment /></RequireAuth> },
        { path: "/guide", element: <AppGuide /> },
        { path: "/tools", element: <Toolkit /> },
        { path: "/privacy-policy", element: <PrivacyPolicy /> },
        // Common short addresses people type or share in marketing.
        { path: "/privacy", element: <Navigate to="/privacy-policy" replace /> },
        { path: "/focus/areas", element: <Navigate to="/profile/focus-areas" replace /> },
        { path: "/history", element: <RequireAuth><History /></RequireAuth> },
        { path: "/focus/steps", element: <RequireAuth><FocusSteps /></RequireAuth> },
        { path: "/focus/action/:id", element: <RequireAuth><FocusAction /></RequireAuth> },
        { path: "/journal", element: <Navigate to="/history" replace /> },
        { path: "/sprint", element: <Navigate to="/dashboard" replace /> },
        { path: "/growth", element: <Navigate to="/progress" replace /> },
        { path: "/reflections", element: <Navigate to="/history?tab=checkins" replace /> },
        { path: "/activity", element: <Navigate to="/history" replace /> },
        { path: "/progress", element: <RequireAuth><Progress /></RequireAuth> },
        { path: "/progress/area/:key", element: <Navigate to="/progress" replace /> },
        { path: "/insights", element: <Navigate to="/progress" replace /> },
        { path: "/timeline", element: <Navigate to="/history" replace /> },
        { path: "/unsubscribe", element: <Unsubscribe /> },
        { path: "/email-unsubscribe", element: <EmailUnsubscribe /> },
        { path: "/terms", element: <Terms /> },
        { path: "/my-therapist", element: <RequireAuth><MyTherapist /></RequireAuth> },
        { path: "/your-support", element: <RequireAuth><YourSupport /></RequireAuth> },
        { path: "/client-sharing-agreement", element: <RequireAuth><ClientSharingAgreement /></RequireAuth> },
        { path: "/intake/:connectionId", element: <RequireAuth><ClientIntakeForm /></RequireAuth> },
        { path: "/journal/new", element: <RequireAuth><JournalNewEntry /></RequireAuth> },
        { path: "/journal/entry/:id", element: <RequireAuth><JournalEntryPage /></RequireAuth> },
        { path: "/contact", element: <Contact /> },
        { path: "/try", element: <TryItNow /> },
        { path: "/reset", element: <Navigate to="/moments/anxious" replace /> },
        { path: "/support/tickets", element: <SupportTickets /> },
        { path: "/join/:token", element: <JoinTherapist /> },
        { path: "/join-therapist", element: <JoinTherapistInvite /> },
        { path: "/invite/:token", element: <Invitation /> },
        { path: "/invitations", element: <Invitations /> },
        { path: "/dpa", element: <DataProcessingAgreement /> },
        { path: "/safeguarding", element: <SafeguardingPolicy /> },
        { path: "/therapist-agreement", element: <TherapistAgreement /> },
        { path: "/acceptable-use", element: <AcceptableUsePolicy /> },
        { path: "/founder", element: <RequireAuth><Founder /></RequireAuth> },
        { path: "/trust", element: <Trust /> },
        { path: "/official-theralink", element: <OfficialTheralink /> },
        { path: "/security-privacy", element: <SecurityPrivacy /> },
        { path: "/clinical-evidence", element: <ClinicalEvidence /> },
        { path: "/mental-health-app", element: <MentalHealthApp /> },
        { path: "/mental-health", element: <MentalHealthHub /> },
        { path: "/security-faq", element: <SecurityFAQ /> },
        { path: "/security/incident-response", element: <IncidentResponse /> },
        { path: "/incident-response", element: <Navigate to="/security/incident-response" replace /> },
        { path: "/security/responsible-disclosure", element: <ResponsibleDisclosure /> },
        { path: "/dpia", element: <DPIA /> },
        { path: "/gdpr", element: <DPIA /> },
        { path: "/profile/focus-areas", element: <FocusAreas /> },
        { path: "/focus/path", element: <Navigate to="/dashboard" replace /> },
        { path: "/focus/goal", element: <Navigate to="/focus/steps" replace /> },
        { path: "/support", element: <Navigate to="/dashboard" replace /> },
        { path: "/focus/new", element: <Navigate to="/focus/steps" replace /> },
        { path: "/ai-transparency", element: <AITransparency /> },
        { path: "/memory", element: <RequireAuth><Memory /></RequireAuth> },
        { path: "/ritual/evening", element: <Navigate to="/moments/cant-sleep" replace /> },
        { path: "/library", element: <PausedGate area="library"><Library /></PausedGate> },
        { path: "/library/:guideId", element: <Library /> },
        // The 4-week plan was removed: Today's focus gives the daily step.
        { path: "/plan/:area", element: <Navigate to="/dashboard" replace /> },
        { path: "/saved", element: <Navigate to="/history?tab=saved" replace /> },
        { path: "/subscription", element: <Subscription /> },
        { path: "/sit", element: <Navigate to="/dashboard" replace /> },
        { path: "/find-support", element: <PausedGate area="find-therapist"><FindSupport /></PausedGate> },
        { path: "/tools/cold-reset", element: <ColdReset /> },
        { path: "/tools/tipp", element: <TIPP /> },
        { path: "/tools/name-it", element: <NameIt /> },
        { path: "/notifications", element: <RequireAuth><Notifications /></RequireAuth> },
        { path: "/settings/notifications", element: <RequireAuth><NotificationSettingsPage /></RequireAuth> },
        { path: "/settings/privacy", element: <RequireAuth><PrivacySettingsPage /></RequireAuth> },

        { path: "/reflect", element: <Reflect /> },
        { path: "/reflect/insight/:noticeKey", element: <Navigate to="/journal/new" replace /> },
        { path: "/connections", element: <Connections /> },
        { path: "/integrations/:provider/callback", element: <OAuthCallback /> },
        // MCP consent: must stay outside every auth guard — it does its own
        // session check and sends signed-out visitors to /auth with the full
        // consent URL preserved in the redirect parameter.
        { path: "/.lovable/oauth/consent", element: <OAuthConsent /> },
        { path: "*", element: <NotFound /> },
      ],
    },
  ],
  {
    future: {
      v7_relativeSplatPath: true,
    },
  }
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
        {/* Route-state updates run inside React.startTransition by default in
            v7, so an already-rendered page stays on screen (instead of snapping
            to the Suspense fallback) while the next route's chunk resolves. */}
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
