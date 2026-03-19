import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useSubscription } from '@/hooks/useSubscription';
import { useDashboardData, calculateTodayCheckedIn, calculateWeeklyModuleStats } from '@/hooks/useDashboardData';
import { useUserContext } from '@/hooks/useUserContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';

import {
  DashboardInsightsRow,
  DashboardMainGrid,
  FavoritesSection,
  DailyWellnessGoals,
  MoodGoalTracker,
  MoodGoalReflection,
  WeeklyProgressSummary,
  FocusAreas,
  TrendChart,
  generateRecommendations,
} from '@/components/dashboard';
import { DailyCheckInCard } from '@/components/dashboard/DailyCheckInCard';
import { AssessmentCard } from '@/components/assessments';
import { PremiumGate } from '@/components/subscription';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function Progress() {
  usePageMeta(PAGE_META.dashboard);
  const navigate = useNavigate();
  const { profile, loading: authLoading } = useAuth();
  const { isPremium } = useSubscription();
  const userContext = useUserContext();
  const [reflectionOpen, setReflectionOpen] = useState(false);
  const [reflectionData, setReflectionData] = useState<{
    goalTarget: number;
    avgMood: number | null;
    goalMet: boolean;
    weeklyCheckIns: number;
  } | null>(null);

  const { data: dashboardData, isLoading: dataLoading } = useDashboardData();
  const showSkeletons = dataLoading;

  const checkIns = dashboardData?.checkIns || [];
  const previousWeekCheckIns = dashboardData?.previousWeekCheckIns || [];
  const tracks = dashboardData?.tracks || [];
  const modules = dashboardData?.modules || [];
  const completions = dashboardData?.completions || [];
  const activeTrackProgress = dashboardData?.activeTrackProgress || null;
  const hasRiskFlag = dashboardData?.hasRiskFlag || false;

  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const { thisWeek: modulesCompletedThisWeek, lastWeek: modulesCompletedLastWeek } = useMemo(
    () => calculateWeeklyModuleStats(completions),
    [completions]
  );

  const recommendations = useMemo(() => {
    if (tracks.length === 0) return [];
    const avgMood = checkIns.length > 0
      ? checkIns.reduce((acc, c) => acc + c.mood_int, 0) / checkIns.length
      : 5;
    const avgStress = checkIns.length > 0
      ? checkIns.reduce((acc, c) => acc + c.stress_int, 0) / checkIns.length
      : 5;
    const completedTracks = userContext.completedTracks.map(name => {
      const track = tracks.find(t => t.name === name);
      return track ? { trackId: track.id, trackName: track.name } : null;
    }).filter(Boolean) as { trackId: string; trackName: string }[];
    return generateRecommendations(avgMood, avgStress, tracks, {
      recentCheckIns: checkIns,
      completedTracks,
      moodTrend: userContext.moodTrend,
      onboardingGoals: profile?.onboarding_goals || [],
    });
  }, [checkIns, tracks, userContext.completedTracks, userContext.moodTrend, profile?.onboarding_goals]);

  if (authLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      {/* Lightweight header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-base font-semibold text-foreground">Progress &amp; Trends</h1>
        </div>
      </header>

      <main id="main-content" className="flex-1 container mx-auto px-4 py-4 space-y-6" role="main" aria-label="Progress content">

        {/* 1. Weekly stat tiles */}
        <PageErrorBoundary>
          <DashboardInsightsRow
            showSkeletons={showSkeletons}
            checkIns={checkIns}
            previousWeekCheckIns={previousWeekCheckIns}
            modulesCompletedThisWeek={modulesCompletedThisWeek}
            modulesCompletedLastWeek={modulesCompletedLastWeek}
            userContext={userContext}
            isPremium={isPremium}
          />
        </PageErrorBoundary>

        {/* 2. Your week at a glance */}
        {!showSkeletons && (
          <WeeklyProgressSummary
            checkIns={checkIns}
            previousWeekCheckIns={previousWeekCheckIns}
            modulesCompletedThisWeek={modulesCompletedThisWeek}
            modulesCompletedLastWeek={modulesCompletedLastWeek}
          />
        )}

        {/* 3. 7-day trend chart */}
        {!showSkeletons && (
          <TrendChart
            checkIns={checkIns}
            previousWeekCheckIns={previousWeekCheckIns}
          />
        )}

        {/* 4. Focus areas */}
        <FocusAreas userContext={userContext} />

        {/* 5. Daily check-in status */}
        <DailyCheckInCard todayCheckedIn={todayCheckedIn} hasRiskFlag={hasRiskFlag} />

        {/* 6. Wellness goals */}
        {checkIns.length >= 1 && (
          <div className="grid md:grid-cols-2 gap-6">
            <PremiumGate feature="daily_goals" compact>
              <DailyWellnessGoals />
            </PremiumGate>
            <PremiumGate feature="mood_goals" compact>
              <MoodGoalTracker
                checkIns={checkIns}
                onReflectionNeeded={(data) => {
                  setReflectionData(data);
                  setReflectionOpen(true);
                }}
              />
            </PremiumGate>
          </div>
        )}

        {/* 7. Favorites */}
        <FavoritesSection />

        {/* 8. Clinical assessment */}
        <AssessmentCard />

        {/* 9. Tracks, circles, achievements */}
        <PageErrorBoundary>
          <DashboardMainGrid
            showSkeletons={showSkeletons}
            todayCheckedIn={todayCheckedIn}
            hasRiskFlag={hasRiskFlag}
            checkIns={checkIns}
            previousWeekCheckIns={previousWeekCheckIns}
            isPremium={isPremium}
            recommendations={recommendations}
            tracks={tracks}
          />
        </PageErrorBoundary>
      </main>

      {reflectionData && (
        <MoodGoalReflection
          open={reflectionOpen}
          onOpenChange={setReflectionOpen}
          goalTarget={reflectionData.goalTarget}
          avgMood={reflectionData.avgMood}
          goalMet={reflectionData.goalMet}
          weeklyCheckIns={reflectionData.weeklyCheckIns}
        />
      )}
      <MobileBottomNav />
      <EmergencyRegulationButton />
    </div>
  );
}
