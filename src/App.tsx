import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { SubscriptionProvider } from "@/lib/subscription-context";
import { ThemeProvider } from "next-themes";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SkipLink } from "@/components/SkipLink";
import { TheraMomentProvider } from "@/components/feedback/TheraMoment";
import { SplashScreen } from "@/components/SplashScreen";


// Lazy load pages for code splitting - reduces initial bundle size
const Landing = lazy(() => import("./pages/Landing"));
const Auth = lazy(() => import("./pages/Auth"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const PreAuthQuestionnaire = lazy(() => import("./pages/PreAuthQuestionnaire"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CheckIn = lazy(() => import("./pages/CheckIn"));
const Tracks = lazy(() => import("./pages/Tracks"));
const Circles = lazy(() => import("./pages/Circles"));
const GetHelp = lazy(() => import("./pages/GetHelp"));
const Profile = lazy(() => import("./pages/Profile"));
const Moderator = lazy(() => import("./pages/Moderator"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Journal = lazy(() => import("./pages/Journal"));
const EmergencyCalm = lazy(() => import("./pages/EmergencyCalm"));
const SupportChat = lazy(() => import("./pages/SupportChat"));
const SkillLibrary = lazy(() => import("./pages/SkillLibrary"));
const Therapist = lazy(() => import("./pages/Therapist"));
const Assessment = lazy(() => import("./pages/Assessment"));
const TherapistClient = lazy(() => import("./pages/TherapistClient"));
const Enterprise = lazy(() => import("./pages/Enterprise"));
const EnterpriseSetup = lazy(() => import("./pages/EnterpriseSetup"));
const TherapistMarketplace = lazy(() => import("./pages/TherapistMarketplace"));
const TherapistProfilePage = lazy(() => import("./pages/TherapistProfilePage"));
const BecomeTherapist = lazy(() => import("./pages/BecomeTherapist"));
const TherapistSignup = lazy(() => import("./pages/TherapistSignup"));
const AppGuide = lazy(() => import("./pages/AppGuide"));
const TherapeuticTools = lazy(() => import("./pages/TherapeuticTools"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const StabilitySprint = lazy(() => import("./pages/StabilitySprint"));
const Growth = lazy(() => import("./pages/Growth"));
const Reflections = lazy(() => import("./pages/Reflections"));
const Activity = lazy(() => import("./pages/Activity"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const Progress = lazy(() => import("./pages/Progress"));
const Terms = lazy(() => import("./pages/Terms"));
const MyTherapist = lazy(() => import("./pages/MyTherapist"));
const JournalNewEntry = lazy(() => import("./pages/JournalNewEntry"));
const Contact = lazy(() => import("./pages/Contact"));
const JoinTherapist = lazy(() => import("./pages/JoinTherapist"));
const DataProcessingAgreement = lazy(() => import("./pages/DataProcessingAgreement"));
const SafeguardingPolicy = lazy(() => import("./pages/SafeguardingPolicy"));
const TherapistAgreement = lazy(() => import("./pages/TherapistAgreement"));
const AcceptableUsePolicy = lazy(() => import("./pages/AcceptableUsePolicy"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Preload core navigation pages during idle time
if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
  window.requestIdleCallback(() => {
    import('./pages/Dashboard');
    import('./pages/CheckIn');
    import('./pages/Progress');
    import('./pages/GetHelp');
    import('./pages/Profile');
    import('./pages/Journal');
    import('./pages/TherapeuticTools');
    import('./pages/SupportChat');
  });
}

// Lightweight fallback — no heavy splash screen between sections
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);
// Root layout component with providers
const RootLayout = () => (
  <AuthProvider>
    <SubscriptionProvider>
      <TheraMomentProvider>
        <TooltipProvider>
          <SkipLink />
          <Toaster />
          <Sonner />
          <OfflineIndicator />
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </TooltipProvider>
      </TheraMomentProvider>
    </SubscriptionProvider>
  </AuthProvider>
);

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
