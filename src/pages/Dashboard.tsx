import { useEffect, useMemo, useRef, useState } from 'react';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { useSubscription } from '@/hooks/useSubscription';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo, calculateWeeklyModuleStats } from '@/hooks/useDashboardData';
import { useUserContext } from '@/hooks/useUserContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

import { calculateStreak, getStreakMilestone } from '@/lib/streakUtils';
import { calculateStreakWithShield } from '@/lib/streakShield';
import { useTheraMoment } from '@/components/feedback/TheraMoment';

import { 
  DashboardHeader,
  DashboardGreeting,
  RiskFlagWarning,
  ContinueTrackCard,
  UpcomingCircleSession,
  DailyQuote,
  FirstVisitWalkthrough,
  SpiralHistoryCard,
  WelcomeBackModal,
  WeeklyProgressSummary,
  FocusAreas,
  TrendChart,
  DailyWellnessGoals,
  TodaysPractice,
} from '@/components/dashboard';
import { AppTour } from '@/components/onboarding/AppTour';
import { GettingStartedChecklist } from '@/components/onboarding/GettingStartedChecklist';
import { DailyCheckInCard } from '@/components/dashboard/DailyCheckInCard';

import { AssessmentCard } from '@/components/assessments';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2/SpiralSessionModal';

import { TherapistConnectionBanner, TherapistAssignmentsCard } from '@/components/therapist';
import { TherapistConsoleBanner } from '@/components/dashboard/TherapistConsoleBanner';
import { MyTherapistCard } from '@/components/client';
import { SubscriptionSuccessModal } from '@/components/subscription';
import { InstallPrompt } from '@/components/InstallPrompt';
import { WeeklyCheckinPrompt } from '@/components/outcomes';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Wind, LineChart } from 'lucide-react';

// Key for storing whether user has expanded the insights section before
const INSIGHTS_KEY = 'dashboard-insights-expanded';

export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const { isPremium } = useSubscription();
  const userContext = useUserContext();
  const navigate = useNavigate();
  const { trigger: triggerThera } = useTheraMoment();
  const [spiralOpen, setSpiralOpen] = useState(false);

  // Progressive disclosure: insights compartment
  const [insightsExpanded, setInsightsExpanded] = useState(() => {
    return localStorage.getItem(INSIGHTS_KEY) === 'true';
  });

  const toggleInsights = () => {
    const next = !insightsExpanded;
    setInsightsExpanded(next);
    localStorage.setItem(INSIGHTS_KEY, String(next));
  };
  
  // Use batched dashboard data with React Query caching
  const { data: dashboardData, isLoading: dataLoading } = useDashboardData();
  
  // Show skeletons during initial load
  const showSkeletons = dataLoading;
  
  // Extract data with defaults
  const checkIns = dashboardData?.checkIns || [];
  const previousWeekCheckIns = dashboardData?.previousWeekCheckIns || [];
  const tracks = dashboardData?.tracks || [];
  const modules = dashboardData?.modules || [];
  const completions = dashboardData?.completions || [];
  const activeTrackProgress = dashboardData?.activeTrackProgress || null;
  const hasRiskFlag = dashboardData?.hasRiskFlag || false;
  
  // Calculate derived state
  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const lastCheckInDaysAgo = useMemo(() => calculateLastCheckInDaysAgo(checkIns, todayCheckedIn), [checkIns, todayCheckedIn]);
  const weeklyStats = useMemo(() => calculateWeeklyModuleStats(completions), [completions]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && profile && !profile.onboarding_completed) {
      navigate('/onboarding');
      return;
    }
  }, [user, profile, authLoading, navigate]);

  // Fire Thera micro-moment once per session when a streak milestone is reached
  const streak = useMemo(() => calculateStreakWithShield(checkIns).streak, [checkIns]);
  const firedStreakRef = useRef(0);
  useEffect(() => {
    if (streak === 0 || dataLoading) return;
    const milestones = [3, 7, 14, 30] as const;
    for (const m of [...milestones].reverse()) {
      if (streak >= m && firedStreakRef.current < m) {
        firedStreakRef.current = m;
        triggerThera(`streak_${m}` as `streak_${typeof m}`);
        break;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streak, dataLoading]);

  // Calculate active track info for "Continue" card
  const activeTrackInfo = useMemo(() => {
    if (!activeTrackProgress) return null;

    const track = tracks.find((t) => t.id === activeTrackProgress.track_id);
    if (!track) return null;

    const trackModules = modules
      .filter((m) => m.track_id === track.id)
      .sort((a, b) => a.order_index - b.order_index);

    if (trackModules.length === 0) return null;

    const completedModuleIds = new Set(completions.map((c) => c.module_id));
    const completedCount = trackModules.filter((m) => completedModuleIds.has(m.id)).length;
    
    if (completedCount === 0) return null;
    
    const nextModule = trackModules.find((m) => !completedModuleIds.has(m.id));
    if (!nextModule) return null;

    const currentIndex = trackModules.findIndex((m) => m.id === nextModule.id) + 1;
    const progress = Math.round((completedCount / trackModules.length) * 100);

    return {
      trackName: track.name,
      trackId: track.id,
      currentModuleTitle: nextModule.title,
      currentModuleIndex: currentIndex,
      currentModuleId: nextModule.id,
      totalModules: trackModules.length,
      progress,
    };
  }, [activeTrackProgress, tracks, modules, completions]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (authLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{tCommon('actions.loading')}</div>
      </div>
    );
  }

  const { streak: currentStreak, shieldUsed, shieldAvailable } = calculateStreakWithShield(checkIns);
  const milestone = getStreakMilestone(currentStreak);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <SubscriptionSuccessModal />
      
      <DashboardHeader 
        userRole={userRole} 
        hasOrganization={!!profile?.organization_id} 
        onSignOut={handleSignOut} 
      />

      <main id="main-content" className="flex-1 container mx-auto px-4 py-4" role="main" aria-label="Dashboard content">
        <RiskFlagWarning hasRiskFlag={hasRiskFlag} />

        {/* Therapist console entry point — visible to approved therapists */}
        {userRole === 'therapist' && (
          <TherapistConsoleBanner />
        )}

        {user && (
          <PageErrorBoundary>
            <TherapistConnectionBanner userId={user.id} />
          </PageErrorBoundary>
        )}

        {/* ── GREETING + STREAK ─────────────────────────────────────────── */}
        <div className="mb-5 flex items-start justify-between gap-3">
          <DashboardGreeting nickname={profile.nickname} todayCheckedIn={todayCheckedIn} checkIns={checkIns} />
          <div className="flex items-center gap-1.5 shrink-0 mt-1">
            <span className="inline-flex items-center gap-1 bg-primary/10 text-primary rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap">
              🔥 {currentStreak > 0 ? `${currentStreak}${milestone ? ' ✨' : ''}` : 'Start streak'}
            </span>
            {currentStreak > 0 && shieldUsed ? (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs text-warning rounded-full px-2 py-0.5 bg-warning/10">
                🛡️
              </span>
            ) : currentStreak > 0 && shieldAvailable && currentStreak >= 3 ? (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground rounded-full px-2 py-0.5 bg-muted/50">
                🛡️
              </span>
            ) : null}
          </div>
        </div>

        {/* ── MAIN CONTENT (7-card ordered list) ────────────────────────── */}
        <div className="space-y-4 mb-6">

          {/* 1. Daily inspiration */}
          <DailyQuote />

          {/* 2. Weekly progress check-in */}
          <WeeklyCheckinPrompt />

          {/* 3. Today's wellness goals */}
          <DailyWellnessGoals />

          {/* 4. Try a 2-minute reset */}
          <Card className="bg-primary/5 border-transparent">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Wind className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-foreground">Try a 2-minute reset</p>
                  <p className="text-xs text-muted-foreground">A short breathing exercise to shift your state.</p>
                </div>
              </div>
              <Button size="sm" asChild>
                <Link to="/emergency-calm">Start</Link>
              </Button>
            </CardContent>
          </Card>

          {/* 5. Continue your journey */}
          {isPremium && activeTrackInfo && (
            <ContinueTrackCard {...activeTrackInfo} />
          )}

          {/* 6. 7 days reset (spiral history — always visible) */}
          <SpiralHistoryCard />

          {/* 7. Today's practice */}
          <TodaysPractice />

        </div>

        {/* My Therapist */}
        <div className="mb-4">
          <MyTherapistCard />
        </div>

        {user && (
          <PageErrorBoundary>
            <div className="mb-4">
              <TherapistAssignmentsCard userId={user.id} />
            </div>
          </PageErrorBoundary>
        )}

        {/* Welcome Back Modal */}
        <WelcomeBackModal lastCheckInDaysAgo={lastCheckInDaysAgo} todayCheckedIn={todayCheckedIn} />

        {/* ── INSIGHTS COMPARTMENT ──────────────────────────────────────── */}
        <div className="mb-4">
          <button
            onClick={toggleInsights}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            aria-expanded={insightsExpanded}
          >
            <span className="flex-1 h-px bg-border/50" />
            <span className="flex items-center gap-1.5 font-medium">
              <LineChart className="h-3.5 w-3.5" />
              {insightsExpanded ? 'Hide insights' : 'Insights & Assessments'}
              {insightsExpanded
                ? <ChevronUp className="h-3.5 w-3.5" />
                : <ChevronDown className="h-3.5 w-3.5" />
              }
            </span>
            <span className="flex-1 h-px bg-border/50" />
          </button>

          {insightsExpanded && (
            <div className="mt-4 space-y-4">

              {/* 1. Your week at a glance */}
              {!showSkeletons && (
                <WeeklyProgressSummary
                  checkIns={checkIns}
                  previousWeekCheckIns={previousWeekCheckIns}
                  modulesCompletedThisWeek={weeklyStats.thisWeek}
                  modulesCompletedLastWeek={weeklyStats.lastWeek}
                />
              )}

              {/* 2. Your focus areas */}
              <FocusAreas userContext={userContext} />

              {/* 3. Daily check-in card */}
              <DailyCheckInCard todayCheckedIn={todayCheckedIn} hasRiskFlag={hasRiskFlag} />

              {/* 4. 7-day trend */}
              {!showSkeletons && (
                <TrendChart
                  checkIns={checkIns}
                  previousWeekCheckIns={previousWeekCheckIns}
                />
              )}

              {/* 5. Clinical assessment */}
              <AssessmentCard />

            </div>
          )}
        </div>
      </main>

      <FirstVisitWalkthrough />
      <AppTour />
      <GettingStartedChecklist />
      <MobileBottomNav />
      <EmergencyRegulationButton />
      <SpiralSessionModal open={spiralOpen} onOpenChange={setSpiralOpen} />
      {/* PWA install nudge — appears automatically when browser fires beforeinstallprompt */}
      <InstallPrompt />
    </div>
  );
}
