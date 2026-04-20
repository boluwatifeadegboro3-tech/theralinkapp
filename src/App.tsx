import { lazy, Suspense, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Outlet, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SkipLink } from "@/components/SkipLink";
import { SplashScreen } from "@/components/SplashScreen";

// Eagerly load only the landing page — everything else is route-split
const Landing = lazy(() => import("./pages/Landing"));
const Auth = lazy(() => import("./pages/Auth"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const PreAuthQuestionnaire = lazy(() => import("./pages/PreAuthQuestionnaire"));

// Core authenticated pages
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CheckIn = lazy(() => import("./pages/CheckIn"));
const Progress = lazy(() => import("./pages/Progress"));
const GetHelp = lazy(() => import("./pages/GetHelp"));
const Profile = lazy(() => import("./pages/Profile"));
const Journal = lazy(() => import("./pages/Journal"));
const TherapeuticTools = lazy(() => import("./pages/TherapeuticTools"));
const SupportChat = lazy(() => import("./pages/SupportChat"));
const Growth = lazy(() => import("./pages/Growth"));
const Activity = lazy(() => import("./pages/Activity"));
const Reflections = lazy(() => import("./pages/Reflections"));
const EmergencyCalm = lazy(() => import("./pages/EmergencyCalm"));
const SkillLibrary = lazy(() => import("./pages/SkillLibrary"));
const Tracks = lazy(() => import("./pages/Tracks"));

// Lazy load infrequently visited pages
const Circles = lazy(() => import("./pages/Circles"));
const Moderator = lazy(() => import("./pages/Moderator"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Therapist = lazy(() => import("./pages/Therapist"));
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
const DataProcessingAgreement = lazy(() => import("./pages/DataProcessingAgreement"));
const SafeguardingPolicy = lazy(() => import("./pages/SafeguardingPolicy"));
const TherapistAgreement = lazy(() => import("./pages/TherapistAgreement"));
const AcceptableUsePolicy = lazy(() => import("./pages/AcceptableUsePolicy"));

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

const PageLoader = () => <SplashScreen />;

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

// Root layout: minimal for "/" (landing-only). For every other route OR after
// idle on landing, the heavy AppShell mounts and provides Auth, Subscription,
// TheraMoment, Toasts, OfflineIndicator, Tooltip context, etc.
const RootLayout = () => {
  useIdlePrefetch();
  const location = useLocation();
  const [shellReady, setShellReady] = useState(false);

  // For non-landing routes, AppShell is required immediately.
  // For landing, defer until idle so it never blocks LCP.
  const isLanding = location.pathname === "/";

  useEffect(() => {
    if (!isLanding) {
      setShellReady(true);
      return;
    }
    const w = window as any;
    const fire = () => setShellReady(true);
    if (typeof w.requestIdleCallback === "function") {
      const h = w.requestIdleCallback(fire, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(h);
    }
    const t = setTimeout(fire, 1500);
    return () => clearTimeout(t);
  }, [isLanding]);

  const outlet = (
    <Suspense fallback={<PageLoader />}>
      <SkipLink />
      <Outlet />
    </Suspense>
  );

  if (!shellReady && isLanding) {
    // Landing page renders WITHOUT the heavy shell to keep critical JS minimal.
    return outlet;
  }

  return (
    <Suspense fallback={outlet}>
      <AppShell>{outlet}</AppShell>
    </Suspense>
  );
};

// Create router with v7 future flags enabled
const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        { path: "/", element: <Landing /> },
        { path: "/auth", element: <Auth /> },
        { path: "/onboarding", element: <Onboarding /> },
        { path: "/questionnaire", element: <PreAuthQuestionnaire /> },
        { path: "/dashboard", element: <Dashboard /> },
        { path: "/check-in", element: <CheckIn /> },
        { path: "/tracks", element: <Tracks /> },
        { path: "/circles", element: <Circles /> },
        { path: "/get-help", element: <GetHelp /> },
        { path: "/profile", element: <Profile /> },
        { path: "/moderator", element: <Moderator /> },
        { path: "/admin", element: <Admin /> },
        { path: "/emergency-calm", element: <EmergencyCalm /> },
        { path: "/support-chat", element: <SupportChat /> },
        { path: "/skill-library", element: <SkillLibrary /> },
        { path: "/therapist", element: <Therapist /> },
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
        { path: "/journal", element: <Journal /> },
        { path: "/sprint", element: <StabilitySprint /> },
        { path: "/growth", element: <Growth /> },
        { path: "/reflections", element: <Reflections /> },
        { path: "/activity", element: <Activity /> },
        { path: "/progress", element: <Progress /> },
        { path: "/unsubscribe", element: <Unsubscribe /> },
        { path: "/email-unsubscribe", element: <EmailUnsubscribe /> },
        { path: "/terms", element: <Terms /> },
        { path: "/my-therapist", element: <MyTherapist /> },
        { path: "/journal/new", element: <JournalNewEntry /> },
        { path: "/contact", element: <Contact /> },
        { path: "/join/:token", element: <JoinTherapist /> },
        { path: "/dpa", element: <DataProcessingAgreement /> },
        { path: "/safeguarding", element: <SafeguardingPolicy /> },
        { path: "/therapist-agreement", element: <TherapistAgreement /> },
        { path: "/acceptable-use", element: <AcceptableUsePolicy /> },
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
