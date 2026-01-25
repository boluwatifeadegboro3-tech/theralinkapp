import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "next-themes";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SkipLink } from "@/components/SkipLink";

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
const EmergencyCalm = lazy(() => import("./pages/EmergencyCalm"));
const SupportChat = lazy(() => import("./pages/SupportChat"));
const SkillLibrary = lazy(() => import("./pages/SkillLibrary"));
const Therapist = lazy(() => import("./pages/Therapist"));
const Assessment = lazy(() => import("./pages/Assessment"));
const TherapistClient = lazy(() => import("./pages/TherapistClient"));
const Enterprise = lazy(() => import("./pages/Enterprise"));
const EnterpriseSetup = lazy(() => import("./pages/EnterpriseSetup"));
const TherapistMarketplace = lazy(() => import("./pages/TherapistMarketplace"));

const queryClient = new QueryClient();

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <BrowserRouter>
          <AuthProvider>
            <TooltipProvider>
              <SkipLink />
              <Toaster />
              <Sonner />
              <OfflineIndicator />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/onboarding" element={<Onboarding />} />
                  <Route path="/questionnaire" element={<PreAuthQuestionnaire />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/check-in" element={<CheckIn />} />
                  <Route path="/tracks" element={<Tracks />} />
                  <Route path="/circles" element={<Circles />} />
                  <Route path="/get-help" element={<GetHelp />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/moderator" element={<Moderator />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/emergency-calm" element={<EmergencyCalm />} />
                  <Route path="/support-chat" element={<SupportChat />} />
                  <Route path="/skill-library" element={<SkillLibrary />} />
                  <Route path="/therapist" element={<Therapist />} />
                  <Route path="/therapist/client/:clientId" element={<TherapistClient />} />
                  <Route path="/therapists" element={<TherapistMarketplace />} />
                  <Route path="/enterprise" element={<Enterprise />} />
                  <Route path="/enterprise/setup" element={<EnterpriseSetup />} />
                  <Route path="/assessment/:type" element={<Assessment />} />
                  <Route path="/assessment" element={<Assessment />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </TooltipProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
