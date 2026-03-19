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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

import {
  DashboardMainGrid,
  FavoritesSection,
  DailyWellnessGoals,
  MoodGoalTracker,
  MoodGoalReflection,
  WeeklyProgressSummary,
  FocusAreas,
  TrendChart,
  AIInsightsPanel,
  generateRecommendations,
} from '@/components/dashboard';
import { DailyCheckInCard } from '@/components/dashboard/DailyCheckInCard';
import { AssessmentCard } from '@/components/assessments';
import { PremiumGate } from '@/components/subscription';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AllToolsHub } from '@/components/tools/AllToolsHub';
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

      <main id="main-content" className="flex-1 container mx-auto px-4 py-4" role="main" aria-label="Progress content">
        <Accordion type="single" collapsible className="space-y-2">

          {/* 1. Therapeutic Tools */}
          <AccordionItem value="therapeutic-tools" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Therapeutic Tools</AccordionTrigger>
            <AccordionContent>
              <AllToolsHub />
            </AccordionContent>
          </AccordionItem>

          {/* 2. Your Week at a Glance */}
          <AccordionItem value="weekly-summary" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Your Week at a Glance</AccordionTrigger>
            <AccordionContent>
              {!showSkeletons && (
                <WeeklyProgressSummary
                  checkIns={checkIns}
                  previousWeekCheckIns={previousWeekCheckIns}
                  modulesCompletedThisWeek={modulesCompletedThisWeek}
                  modulesCompletedLastWeek={modulesCompletedLastWeek}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 3. AI Insights */}
          <AccordionItem value="ai-insights" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">AI Insights</AccordionTrigger>
            <AccordionContent>
              {isPremium ? (
                <AIInsightsPanel maxInsights={5} />
              ) : (
                <p className="text-sm text-muted-foreground py-2">AI Insights are available on the Premium plan. <a href="/profile" className="underline text-primary">Upgrade →</a></p>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 4. 7-Day Trend */}
          <AccordionItem value="trend-chart" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">7-Day Trend</AccordionTrigger>
            <AccordionContent>
              {!showSkeletons && (
                <TrendChart
                  checkIns={checkIns}
                  previousWeekCheckIns={previousWeekCheckIns}
                />
              )}
            </AccordionContent>
          </AccordionItem>

          {/* 4. Focus Areas */}
          <AccordionItem value="focus-areas" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Focus Areas</AccordionTrigger>
            <AccordionContent>
              <FocusAreas userContext={userContext} />
            </AccordionContent>
          </AccordionItem>

          {/* 5. Daily Check-In */}
          <AccordionItem value="daily-checkin" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Daily Check-In</AccordionTrigger>
            <AccordionContent>
              <DailyCheckInCard todayCheckedIn={todayCheckedIn} hasRiskFlag={hasRiskFlag} />
            </AccordionContent>
          </AccordionItem>

          {/* 6. Wellness Goals */}
          {checkIns.length >= 1 && (
            <AccordionItem value="wellness-goals" className="border border-border/50 rounded-lg px-4 bg-card">
              <AccordionTrigger className="text-sm font-semibold hover:no-underline">Wellness Goals</AccordionTrigger>
              <AccordionContent>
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
              </AccordionContent>
            </AccordionItem>
          )}

          {/* 7. Saved Favourites */}
          <AccordionItem value="favourites" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Saved Favourites</AccordionTrigger>
            <AccordionContent>
              <FavoritesSection />
            </AccordionContent>
          </AccordionItem>

          {/* 8. Clinical Assessment */}
          <AccordionItem value="assessment" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Clinical Assessment</AccordionTrigger>
            <AccordionContent>
              <AssessmentCard />
            </AccordionContent>
          </AccordionItem>

          {/* 9. Tracks & Achievements */}
          <AccordionItem value="tracks-achievements" className="border border-border/50 rounded-lg px-4 bg-card">
            <AccordionTrigger className="text-sm font-semibold hover:no-underline">Tracks &amp; Achievements</AccordionTrigger>
            <AccordionContent>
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
            </AccordionContent>
          </AccordionItem>

        </Accordion>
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

