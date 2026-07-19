import { lazy, Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Outlet, Navigate, useLocation, useNavigationType } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "framer-motion";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SkipLink } from "@/components/SkipLink";
import { SplashScreen } from "@/components/SplashScreen";
import { NavigationTracker } from "@/components/navigation/NavigationTracker";
import { AddToHomeBanner } from "@/components/pwa/AddToHomeBanner";
import { ResumeCheckInBanner } from "@/components/checkin/ResumeCheckInBanner";
import { AuthenticatedRedirect } from "@/components/auth/AuthenticatedRedirect";
import { useIsScrolling } from "@/hooks/useIsScrolling";


// Eagerly load only the landing page — everything else is route-split
const Landing = lazy(() => import("./pages/Landing"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const RoleSelect = lazy(() => import("./pages/RoleSelect"));
const TherapistOnboarding = lazy(() => import("./pages/TherapistOnboarding"));
const PreAuthQuestionnaire = lazy(() => import("./pages/PreAuthQuestionnaire"));

// Core authenticated pages
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CheckIn = lazy(() => import("./pages/CheckInFlow"));
const Progress = lazy(() => import("./pages/Progress"));
const GetHelp = lazy(() => import("./pages/GetHelp"));
const Profile = lazy(() => import("./pages/Profile"));
const History = lazy(() => import("./pages/History"));
const TherapeuticTools = lazy(() => import("./pages/TherapeuticTools"));
const SupportChat = lazy(() => import("./pages/SupportChat"));
const Growth = lazy(() => import("./pages/Growth"));
const Activity = lazy(() => import("./pages/Activity"));
const Timeline = lazy(() => import("./pages/Timeline"));
const WellbeingDimensionDetail = lazy(() => import("./pages/WellbeingDimensionDetail"));

const EmergencyCalm = lazy(() => import("./pages/EmergencyCalm"));
const MomentSpiralling = lazy(() => import("./pages/moments/Spiralling"));
const MomentOverwhelmed = lazy(() => import("./pages/moments/Overwhelmed"));
const MomentGround = lazy(() => import("./pages/moments/Ground"));
const MomentFarAway = lazy(() => import("./pages/moments/FarAway"));
const MomentAnger = lazy(() => import("./pages/moments/Anger"));
const MomentGrief = lazy(() => import("./pages/moments/Grief"));
const SkillLibrary = lazy(() => import("./pages/SkillLibrary"));
const Tracks = lazy(() => import("./pages/Tracks"));

// Lazy load infrequently visited pages
const Circles = lazy(() => import("./pages/Circles"));
const Moderator = lazy(() => import("./pages/Moderator"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
const FocusAreas = lazy(() => import("./pages/FocusAreas"));
const SupportPath = lazy(() => import("./pages/focus/SupportPath"));
const AITransparency = lazy(() => import("./pages/AITransparency"));
const Memory = lazy(() => import("./pages/Memory"));
const EveningRitual = lazy(() => import("./pages/EveningRitual"));
const Therapist = lazy(() => import("./pages/Therapist"));
const TherapistWelcome = lazy(() => import("./pages/TherapistWelcome"));
const TherapistDemoClient = lazy(() => import("./pages/TherapistDemoClient"));
const TherapistDemoClientExperience = lazy(() => import("./pages/TherapistDemoClientExperience"));
const Assessment = lazy(() => import("./pages/Assessment"));
const TherapistClient = lazy(() => import("./pages/TherapistClient"));
const Enterprise = lazy(() => import("./pages/Enterprise"));
const EnterpriseSetup = lazy(() => import("./pages/EnterpriseSetup"));
const TherapistMarketplace = lazy(() => import("./pages/TherapistMarketplace"));
const TherapistProfilePage = lazy(() => import("./pages/TherapistProfilePage"));
const BecomeTherapist = lazy(() => import("./pages/BecomeTherapist"));
const TherapistSignup = lazy(() => import("./pages/TherapistSignup"));
const TherapistPending = lazy(() => import("./pages/TherapistPending"));
const AppGuide = lazy(() => import("./pages/AppGuide"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const StabilitySprint = lazy(() => import("./pages/StabilitySprint"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const EmailUnsubscribe = lazy(() => import("./pages/EmailUnsubscribe"));
const Terms = lazy(() => import("./pages/Terms"));
const MyTherapist = lazy(() => import("./pages/MyTherapist"));
const JournalNewEntry = lazy(() => import("./pages/JournalNewEntry"));
const Contact = lazy(() => import("./pages/Contact"));
const JoinTherapist = lazy(() => import("./pages/JoinTherapist"));
const Invitation = lazy(() => import("./pages/Invitation"));
const Invitations = lazy(() => import("./pages/Invitations"));
const DataProcessingAgreement = lazy(() => import("./pages/DataProcessingAgreement"));
const SafeguardingPolicy = lazy(() => import("./pages/SafeguardingPolicy"));
const TherapistAgreement = lazy(() => import("./pages/TherapistAgreement"));
const AcceptableUsePolicy = lazy(() => import("./pages/AcceptableUsePolicy"));
const Founder = lazy(() => import("./pages/Founder"));
const Trust = lazy(() => import("./pages/Trust"));
const IncidentResponse = lazy(() => import("./pages/IncidentResponse"));
const DPIA = lazy(() => import("./pages/DPIA"));
const Library = lazy(() => import("./pages/Library"));
const Sit = lazy(() => import("./pages/Sit"));
const FindSupport = lazy(() => import("./pages/FindSupport"));
const AdminModeration = lazy(() => import("./pages/AdminModeration"));
const ColdReset = lazy(() => import("./pages/tools/ColdReset"));
const TIPP = lazy(() => import("./pages/tools/TIPP"));
const Notifications = lazy(() => import("./pages/Notifications"));
const NotificationSettingsPage = lazy(() => import("./pages/NotificationSettingsPage"));

const Reflect = lazy(() => import("./pages/Reflect"));
const InsightReflection = lazy(() => import("./pages/InsightReflection"));
const OAuthCallback = lazy(() => import("./pages/OAuthCallback"));
const Connections = lazy(() => import("./pages/Connections"));

// Heavy AppShell — auth/subscription/toaster providers and adornments.
// Loaded lazily so the landing page doesn't ship them in the initial bundle.
const AppShell = lazy(() => import("./components/AppShell"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Neutral cream surface for in-app route transitions — prevents the
// full Theralink splash from flashing on every lazy navigation. The
// initial-load splash (inline HTML in index.html) is the only branded loader.
const PageLoader = () => (
  <div
    className="route-frame"
    style={{ backgroundColor: "#f7f4ef", overflow: "hidden" }}
    aria-hidden="true"
  />
);
const InitialLoader = () => <SplashScreen />;

// Warm up the most likely next routes during browser idle time.
const useIdlePrefetch = () => {
  useEffect(() => {
    const prefetch = () => {
      import("./pages/Dashboard");
      import("./pages/Auth");
      // Prefetch the heavy shell so navigation off "/" feels instant
      import("./components/AppShell");
    };
    const w = window as any;
    if (typeof w.requestIdleCallback === "function") {
      const handle = w.requestIdleCallback(prefetch, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(handle);
    }
    const t = setTimeout(prefetch, 2000);
    return () => clearTimeout(t);
  }, []);
};

// Single-screen transition pattern: AnimatePresence with mode="wait" ensures
// the outgoing route fully exits and unmounts before the incoming route
// mounts. This prevents two pages from ever rendering simultaneously, which
// was the root cause of "feature flashes" during navigation.
const EASE: Transition["ease"] = [0.25, 0.1, 0.25, 1];

const RouteTransition = () => {
  const location = useLocation();
  const navType = useNavigationType(); // PUSH | REPLACE | POP
  const reduce = useReducedMotion();
  const isBack = navType === "POP";

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="route-frame"
        initial={
          reduce
            ? { opacity: 0 }
            : isBack
              ? { opacity: 0, x: -24 }
              : { opacity: 0, scale: 0.98, y: 8 }
        }
        animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1, y: 0 }}
        exit={
          reduce
            ? { opacity: 0 }
            : isBack
              ? { opacity: 0, x: 24 }
              : { opacity: 0 }
        }
        transition={
          {
            duration: reduce ? 0.15 : 0.35,
            ease: EASE,
            exit: { duration: 0.2, ease: "easeOut" },
          } as Transition
        }
        style={{
          position: "relative",
          zIndex: 10,
          willChange: "opacity, transform",
        }}
      >
        <Suspense fallback={<PageLoader />}>
          <NavigationTracker />
          <Outlet />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};


const RootLayout = () => {
  useIdlePrefetch();
  useIsScrolling();
  return (
    <Suspense fallback={<InitialLoader />}>
      <AppShell>
        <SkipLink />
        <RouteTransition />
        <ResumeCheckInBanner />
        <AddToHomeBanner />
      </AppShell>
    </Suspense>
  );
};

// Create router with v7 future flags enabled
const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        { path: "/", element: <AuthenticatedRedirect><Landing /></AuthenticatedRedirect> },
        { path: "/auth", element: <AuthenticatedRedirect><Auth /></AuthenticatedRedirect> },
        // NOTE: /reset-password must NOT be wrapped in AuthenticatedRedirect —
        // the recovery link auto-signs the user in and the guard would send
        // them into the dashboard before they can set a new password.
        { path: "/reset-password", element: <ResetPassword /> },
        { path: "/onboarding", element: <Onboarding /> },
        { path: "/role-select", element: <RoleSelect /> },
        { path: "/therapist/onboarding", element: <TherapistOnboarding /> },
        { path: "/therapist-intake", element: <Navigate to="/therapist/onboarding" replace /> },
        { path: "/questionnaire", element: <AuthenticatedRedirect><PreAuthQuestionnaire /></AuthenticatedRedirect> },
        { path: "/dashboard", element: <Dashboard /> },
        { path: "/check-in", element: <CheckIn /> },
        { path: "/tracks", element: <Tracks /> },
        { path: "/circles", element: <Circles /> },
        { path: "/get-help", element: <GetHelp /> },
        { path: "/profile", element: <Profile /> },
        { path: "/settings", element: <Profile /> },
        { path: "/moderator", element: <Moderator /> },
        { path: "/admin", element: <Admin /> },
        { path: "/emergency-calm", element: <EmergencyCalm /> },
        { path: "/moments/spiralling", element: <MomentSpiralling /> },
        { path: "/moments/overwhelmed", element: <MomentOverwhelmed /> },
        { path: "/moments/ground", element: <MomentGround /> },
        { path: "/moments/faraway", element: <MomentFarAway /> },
        { path: "/moments/anger", element: <MomentAnger /> },
        { path: "/moments/grief", element: <MomentGrief /> },
        { path: "/support-chat", element: <SupportChat /> },
        { path: "/thera", element: <SupportChat /> },
        { path: "/chat", element: <SupportChat /> },
        { path: "/skill-library", element: <SkillLibrary /> },
        { path: "/therapist", element: <Therapist /> },
        { path: "/therapist/welcome", element: <TherapistWelcome /> },
        { path: "/therapist/demo-client", element: <TherapistDemoClient /> },
        { path: "/therapist/demo-client-experience", element: <TherapistDemoClientExperience /> },
        { path: "/therapist/client/:clientId", element: <TherapistClient /> },
        { path: "/therapists", element: <TherapistMarketplace /> },
        { path: "/therapists/:id", element: <TherapistProfilePage /> },
        { path: "/become-therapist", element: <BecomeTherapist /> },
        { path: "/therapist-signup", element: <TherapistSignup /> },
        { path: "/therapist-pending", element: <TherapistPending /> },
        { path: "/enterprise", element: <Enterprise /> },
        { path: "/enterprise/setup", element: <EnterpriseSetup /> },
        { path: "/assessment/:type", element: <Assessment /> },
        { path: "/assessment", element: <Assessment /> },
        { path: "/guide", element: <AppGuide /> },
        { path: "/tools", element: <TherapeuticTools /> },
        { path: "/privacy-policy", element: <PrivacyPolicy /> },
        { path: "/history", element: <History /> },
        { path: "/journal", element: <Navigate to="/history" replace /> },
        { path: "/sprint", element: <StabilitySprint /> },
        { path: "/growth", element: <Growth /> },
        { path: "/reflections", element: <Navigate to="/history?tab=checkins" replace /> },
        { path: "/activity", element: <Activity /> },
        { path: "/progress", element: <Progress /> },
        { path: "/timeline", element: <Timeline /> },
        { path: "/wellbeing/:dimension", element: <WellbeingDimensionDetail /> },
        { path: "/unsubscribe", element: <Unsubscribe /> },
        { path: "/email-unsubscribe", element: <EmailUnsubscribe /> },
        { path: "/terms", element: <Terms /> },
        { path: "/my-therapist", element: <MyTherapist /> },
        { path: "/journal/new", element: <JournalNewEntry /> },
        { path: "/contact", element: <Contact /> },
        { path: "/join/:token", element: <JoinTherapist /> },
        { path: "/invite/:token", element: <Invitation /> },
        { path: "/invitations", element: <Invitations /> },
        { path: "/dpa", element: <DataProcessingAgreement /> },
        { path: "/safeguarding", element: <SafeguardingPolicy /> },
        { path: "/therapist-agreement", element: <TherapistAgreement /> },
        { path: "/acceptable-use", element: <AcceptableUsePolicy /> },
        { path: "/founder", element: <Founder /> },
        { path: "/trust", element: <Trust /> },
        { path: "/security/incident-response", element: <IncidentResponse /> },
        { path: "/incident-response", element: <IncidentResponse /> },
        { path: "/dpia", element: <DPIA /> },
        { path: "/gdpr", element: <DPIA /> },
        { path: "/profile/focus-areas", element: <FocusAreas /> },
        { path: "/focus/path", element: <SupportPath /> },
        { path: "/ai-transparency", element: <AITransparency /> },
        { path: "/memory", element: <Memory /> },
        { path: "/ritual/evening", element: <EveningRitual /> },
        { path: "/library", element: <Library /> },
        { path: "/sit", element: <Sit /> },
        { path: "/find-support", element: <FindSupport /> },
        { path: "/admin/moderation", element: <AdminModeration /> },
        { path: "/tools/cold-reset", element: <ColdReset /> },
        { path: "/tools/tipp", element: <TIPP /> },
        { path: "/notifications", element: <Notifications /> },
        { path: "/settings/notifications", element: <NotificationSettingsPage /> },

        { path: "/reflect", element: <Reflect /> },
        { path: "/reflect/insight/:noticeKey", element: <InsightReflection /> },
        { path: "/connections", element: <Connections /> },
        { path: "/integrations/:provider/callback", element: <OAuthCallback /> },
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
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
