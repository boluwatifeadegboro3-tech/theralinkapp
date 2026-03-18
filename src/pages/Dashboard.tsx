import { useEffect, useMemo, useRef, useState } from 'react';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { useSubscription } from '@/hooks/useSubscription';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo, calculateWeeklyModuleStats } from '@/hooks/useDashboardData';
import { useUserContext } from '@/hooks/useUserContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

import { calculateStreak, getStreakMilestone } from '@/lib/streakUtils';
import { calculateStreakWithShield, getDaysUntilNextShield } from '@/lib/streakShield';
import { useTheraMoment } from '@/components/feedback/TheraMoment';

import { 
  DashboardHeader,
  DashboardGreeting,
  RiskFlagWarning,
  ContinueTrackCard,
  generateRecommendations,
  FavoritesSection,
  UpcomingCircleSession,
  DashboardInsightsRow,
  DashboardMainGrid,
  DailyQuote,
  QuickActionHub,
  FirstVisitWalkthrough,
  SpiralHistoryCard,
  DailyWellnessGoals,
  WelcomeBackModal,
  WeeklyChallengeCard,
  MoodGoalTracker,
  MoodGoalReflection,
} from '@/components/dashboard';
import { TodayFocusCard } from '@/components/dashboard/TodayFocusCard';
import { RotatingPromoBanner } from '@/components/dashboard/RotatingPromoBanner';
import { StabilitySprintBanner } from '@/components/sprint/StabilitySprintBanner';
import { AppTour } from '@/components/onboarding/AppTour';
import { GettingStartedChecklist } from '@/components/onboarding/GettingStartedChecklist';

import { DailySkillSuggestion } from '@/components/skills';
import { WeeklyCheckinPrompt } from '@/components/outcomes';
import { AssessmentCard } from '@/components/assessments';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { SpiralFollowUpHandler } from '@/components/emergency/spiral-v2/SpiralFollowUpHandler';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2/SpiralSessionModal';

import { TherapistConnectionBanner, TherapistAssignmentsCard } from '@/components/therapist';
import { TherapistConsoleBanner } from '@/components/dashboard/TherapistConsoleBanner';
import { TherapistChatWidget, MyTherapistCard } from '@/components/client';
import { SubscriptionSuccessModal, PremiumGate } from '@/components/subscription';
import { InstallPrompt, InlinePWANudge } from '@/components/InstallPrompt';

import { ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Key for storing whether user has expanded the progress section before
const EXPANDED_KEY = 'dashboard-progress-expanded';

export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const { isPremium } = useSubscription();
  const userContext = useUserContext();
  const navigate = useNavigate();
  const { trigger: triggerThera } = useTheraMoment();
  const [spiralOpen, setSpiralOpen] = useState(false);
  const [reflectionOpen, setReflectionOpen] = useState(false);
  const [reflectionData, setReflectionData] = useState<{
    goalTarget: number;
    avgMood: number | null;
    goalMet: boolean;
    weeklyCheckIns: number;
  } | null>(null);

  // Progressive disclosure: expand state — returning users default to expanded
  const [progressExpanded, setProgressExpanded] = useState(() => {
    return localStorage.getItem(EXPANDED_KEY) === 'true';
  });

  const toggleProgress = () => {
    const next = !progressExpanded;
    setProgressExpanded(next);
    localStorage.setItem(EXPANDED_KEY, String(next));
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
  const recentSpiralCount = dashboardData?.recentSpiralCount ?? 0;
  
  // Calculate derived state
  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const lastCheckInDaysAgo = useMemo(() => calculateLastCheckInDaysAgo(checkIns, todayCheckedIn), [checkIns, todayCheckedIn]);
  const { thisWeek: modulesCompletedThisWeek, lastWeek: modulesCompletedLastWeek } = useMemo(
    () => calculateWeeklyModuleStats(completions),
    [completions]
  );

  // Smart visibility: last mood/stress from most recent check-in
  const lastMood = useMemo(() => checkIns[0]?.mood_int ?? null, [checkIns]);
  const lastStress = useMemo(() => checkIns[0]?.stress_int ?? null, [checkIns]);

  // Smart visibility: spiral sessions in last 14 days (real DB count)
  const hasSpiralRecently = recentSpiralCount > 0;

  // Smart visibility: has done ≥1 check-in this week
  const hasCheckedInThisWeek = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return checkIns.some(c => new Date(c.created_at) > sevenDaysAgo);
  }, [checkIns]);

  // Smart visibility: weekly challenge — must have checked in this week AND ≥3 total
  const showWeeklyChallenge = hasCheckedInThisWeek && checkIns.length >= 3;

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

  // Calculate recommendations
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
  const daysUntilShield = getDaysUntilNextShield();
  const milestone = getStreakMilestone(currentStreak);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <SubscriptionSuccessModal />
      
      <DashboardHeader 
        userRole={userRole} 
        hasOrganization={!!profile?.organization_id} 
        onSignOut={handleSignOut} 
      />

      <main id="main-content" className="flex-1 container mx-auto px-4 py-6" role="main" aria-label="Dashboard content">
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

        {/* Rotating promotional banner */}
        <RotatingPromoBanner isPremium={isPremium} />

        {/* ── ABOVE THE FOLD ─────────────────────────────────────────── */}

        {/* Greeting + streak inline */}
        <div className="mb-6">
          <DashboardGreeting nickname={profile.nickname} todayCheckedIn={todayCheckedIn} checkIns={checkIns} />
          {currentStreak > 0 && (
            <div className="flex items-center gap-2 flex-wrap -mt-2">
              <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full px-3 py-1 text-sm font-semibold">
                🔥 {currentStreak}-day streak
                {milestone && <span>✨</span>}
              </span>
              {shieldUsed && (
                <span className="inline-flex items-center gap-1 text-xs text-warning border border-warning/30 bg-warning/10 rounded-full px-2.5 py-0.5">
                  🛡️ Shield used — streak protected!
                </span>
              )}
              {!shieldUsed && shieldAvailable && currentStreak >= 3 && (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground border border-border rounded-full px-2.5 py-0.5">
                  🛡️ Shield ready
                </span>
              )}
              {!shieldAvailable && daysUntilShield > 0 && (
                <span className="text-xs text-muted-foreground">
                  Shield recharges in {daysUntilShield}d
                </span>
              )}
            </div>
          )}
        </div>

        {/* Stability Sprint - high priority contextual */}
        <StabilitySprintBanner />

        {/* Spiral follow-up check */}
        <SpiralFollowUpHandler onReopenSpiral={() => setSpiralOpen(true)} />

        {/* Spiral history — only if user has had recent spiral sessions */}
        {hasSpiralRecently && (
          <div className="mb-6">
            <SpiralHistoryCard />
          </div>
        )}

        {/* TODAY'S FOCUS — single most relevant action */}
        {!showSkeletons && (
          <div className="mb-6">
            <TodayFocusCard
              todayCheckedIn={todayCheckedIn}
              lastMood={lastMood}
              lastStress={lastStress}
              activeTrackInfo={isPremium ? activeTrackInfo : null}
              streak={currentStreak}
            />
          </div>
        )}

        {isPremium && activeTrackInfo && !hasRiskFlag && (
          <div className="mb-6">
            <ContinueTrackCard {...activeTrackInfo} />
          </div>
        )}

        {/* Quick action hub */}
        <PageErrorBoundary>
          <div id="quick-action-hub" className="mb-6">
            <QuickActionHub />
          </div>
        </PageErrorBoundary>

        {/* My Therapist: shows pending invites + active connection with chat */}
        <div className="mb-6">
          <MyTherapistCard />
        </div>

        {user && (
          <PageErrorBoundary>
            <div className="mb-6">
              <TherapistAssignmentsCard userId={user.id} />
            </div>
          </PageErrorBoundary>
        )}

        {/* Welcome Back Modal */}
        <WelcomeBackModal lastCheckInDaysAgo={lastCheckInDaysAgo} todayCheckedIn={todayCheckedIn} />

        <WeeklyCheckinPrompt />

        {/* PWA install nudge — iOS-aware, shown once */}
        <InlinePWANudge />

        {/* ── PROGRESSIVE DISCLOSURE ─────────────────────────────────── */}
        <div className="mb-6">
          <button
            onClick={toggleProgress}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors text-sm font-medium text-foreground"
            aria-expanded={progressExpanded}
          >
            <span className="flex items-center gap-2">
              <span>📊</span>
              <span>More — progress &amp; explore</span>
            </span>
            {progressExpanded
              ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
              : <ChevronDown className="h-4 w-4 text-muted-foreground" />
            }
          </button>

          {progressExpanded && (
            <div className="mt-4 space-y-6">
              {/* Daily personalized quote */}
              <DailyQuote />

              {/* Daily Wellness Goals + Mood Goal */}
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

              {/* Weekly Challenge */}
              {showWeeklyChallenge && (
                <PremiumGate feature="weekly_challenges" compact>
                  <WeeklyChallengeCard />
                </PremiumGate>
              )}

              {/* Secondary engagement grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AssessmentCard />
                <DailySkillSuggestion />
                {isPremium && <UpcomingCircleSession />}
              </div>

              <FavoritesSection />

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
            </div>
          )}
        </div>
      </main>

      <FirstVisitWalkthrough />
      <AppTour />
      <GettingStartedChecklist />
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
      <SpiralSessionModal open={spiralOpen} onOpenChange={setSpiralOpen} />
      {/* PWA install nudge — appears automatically when browser fires beforeinstallprompt */}
      <InstallPrompt />
    </div>
  );
}
