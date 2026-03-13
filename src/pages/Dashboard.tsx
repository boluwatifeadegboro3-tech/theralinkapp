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
import { calculateStreakWithShield, getDaysUntilNextShield } from '@/lib/streakShield';
import { useTheraMoment } from '@/components/feedback/TheraMoment';
import { WeeklySummaryCard } from '@/components/dashboard/WeeklySummaryCard';
import { 
  DashboardHeader,
  DashboardGreeting,
  RiskFlagWarning,
  ConsistencyNudgeBanner,
  PremiumUpgradeBanner,
  AISupportBanner,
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
import { StabilitySprintBanner } from '@/components/sprint/StabilitySprintBanner';
import { AppTour } from '@/components/onboarding/AppTour';
import { GettingStartedChecklist } from '@/components/onboarding/GettingStartedChecklist';
import { WeeklyEmotionalReport } from '@/components/dashboard/WeeklyEmotionalReport';

import { DailySkillSuggestion } from '@/components/skills';
import { WeeklyCheckinPrompt } from '@/components/outcomes';
import { AssessmentCard } from '@/components/assessments';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { SpiralFollowUpHandler } from '@/components/emergency/spiral-v2/SpiralFollowUpHandler';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2/SpiralSessionModal';
import { ReferralBanner } from '@/components/referral/ReferralBanner';
import { TherapistConnectionBanner, TherapistAssignmentsCard } from '@/components/therapist';
import { TherapistChatWidget, MyTherapistCard } from '@/components/client';
import { SubscriptionSuccessModal, PremiumGate } from '@/components/subscription';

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

  // Smart visibility: account age in days
  const accountAgeDays = useMemo(() => {
    if (!profile?.created_at) return 0;
    return (Date.now() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24);
  }, [profile?.created_at]);

  // Smart visibility: referral banner — account ≥ 7 days old
  const accountOldEnoughForReferral = accountAgeDays >= 7;

  // Smart visibility: premium banner — ≥3 check-ins AND account ≥3 days old
  const hasUsedEnoughForPremiumBanner = useMemo(
    () => checkIns.length >= 3 && accountAgeDays >= 3,
    [checkIns.length, accountAgeDays]
  );

  // Smart visibility: AI banner — only if user has at least 1 check-in
  const showAIBanner = checkIns.length >= 1;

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

  // Fire Thera micro-moment when a streak milestone is first reached in this session
  const streak = useMemo(() => calculateStreakWithShield(checkIns).streak, [checkIns]);
  const firedStreakMilestone = useState<number>(0);
  useEffect(() => {
    if (streak === 0 || dataLoading) return;
    if (streak >= 30 && firedStreakMilestone[0] < 30) {
      triggerThera('streak_30');
      firedStreakMilestone[1](30);
    } else if (streak >= 14 && firedStreakMilestone[0] < 14) {
      triggerThera('streak_14');
      firedStreakMilestone[1](14);
    } else if (streak >= 7 && firedStreakMilestone[0] < 7) {
      triggerThera('streak_7');
      firedStreakMilestone[1](7);
    } else if (streak >= 3 && firedStreakMilestone[0] < 3) {
      triggerThera('streak_3');
      firedStreakMilestone[1](3);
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

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <SubscriptionSuccessModal />
      
      <DashboardHeader 
        userRole={userRole} 
        hasOrganization={!!profile?.organization_id} 
        onSignOut={handleSignOut} 
      />

      <main id="main-content" className="flex-1 container mx-auto px-4 py-8" role="main" aria-label="Dashboard content">
        <RiskFlagWarning hasRiskFlag={hasRiskFlag} />

        {user && (
          <PageErrorBoundary>
            <div className="mb-6">
              <TherapistConnectionBanner userId={user.id} />
            </div>
          </PageErrorBoundary>
        )}

        <DashboardGreeting nickname={profile.nickname} todayCheckedIn={todayCheckedIn} checkIns={checkIns} />

        {/* Streak Counter — with shield indicator */}
        {(() => {
          const { streak, shieldUsed, shieldAvailable } = calculateStreakWithShield(checkIns);
          const milestone = getStreakMilestone(streak);
          const daysUntilShield = getDaysUntilNextShield();
          return streak > 0 ? (
            <div className="mb-4 flex items-center gap-2 px-1 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full px-3 py-1 text-sm font-semibold">
                🔥 {streak}-day streak
                {milestone && <span>✨</span>}
              </span>
              {shieldUsed && (
                <span className="inline-flex items-center gap-1 text-xs text-warning border border-warning/30 bg-warning/10 rounded-full px-2.5 py-0.5">
                  🛡️ Shield used — streak protected!
                </span>
              )}
              {!shieldUsed && shieldAvailable && streak >= 3 && (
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
          ) : null;
        })()}

        {/* Weekly summary — only when user has check-ins this week */}
        {checkIns.length >= 3 && (
          <WeeklySummaryCard checkIns={checkIns} previousWeekCheckIns={previousWeekCheckIns} />
        )}

        {/* TODAY'S FOCUS — single most relevant action */}
        {!showSkeletons && (
          <TodayFocusCard
            todayCheckedIn={todayCheckedIn}
            lastMood={lastMood}
            lastStress={lastStress}
            activeTrackInfo={isPremium ? activeTrackInfo : null}
            streak={calculateStreakWithShield(checkIns).streak}
          />
        )}

        {/* Stability Sprint - top priority banner */}
        <StabilitySprintBanner />

        {/* Weekly emotional report */}
        <WeeklyEmotionalReport />

        {/* Spiral follow-up check */}
        <SpiralFollowUpHandler onReopenSpiral={() => setSpiralOpen(true)} />

        {/* Spiral history — only if user has had recent spiral sessions */}
        {hasSpiralRecently && (
          <div className="mb-6">
            <SpiralHistoryCard />
          </div>
        )}

        {/* Daily personalized quote */}
        <div className="mb-6" id="quote">
          <DailyQuote />
        </div>

        {/* Daily Wellness Goals + Mood Goal side by side on desktop */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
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

        {/* Weekly Challenge — only if user has checked in this week AND ≥3 total check-ins */}
        {showWeeklyChallenge && (
          <div className="mb-6">
            <PremiumGate feature="weekly_challenges" compact>
              <WeeklyChallengeCard />
            </PremiumGate>
          </div>
        )}

        {/* Welcome Back Modal */}
        <WelcomeBackModal lastCheckInDaysAgo={lastCheckInDaysAgo} todayCheckedIn={todayCheckedIn} />

        {/* Consistency nudge — only when away ≥2 days */}
        {lastCheckInDaysAgo >= 2 && (
          <ConsistencyNudgeBanner
            lastCheckInDaysAgo={lastCheckInDaysAgo} 
            todayCheckedIn={todayCheckedIn} 
          />
        )}

        {isPremium && activeTrackInfo && !hasRiskFlag && (
          <div className="mb-6">
            <ContinueTrackCard {...activeTrackInfo} />
          </div>
        )}

        {/* Premium banner — only once user has used the app a bit */}
        {hasUsedEnoughForPremiumBanner && <PremiumUpgradeBanner isPremium={isPremium} />}

        {/* AI Support banner — only once user has at least 1 check-in */}
        {showAIBanner && <AISupportBanner hasRiskFlag={hasRiskFlag} />}

        {/* Referral banner — only after ≥7 days on platform */}
        {accountOldEnoughForReferral && (
          <div className="mb-6">
            <ReferralBanner />
          </div>
        )}

        <PageErrorBoundary><div id="quick-action-hub"><QuickActionHub /></div></PageErrorBoundary>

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

        {/* Secondary engagement row */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <AssessmentCard />
          <DailySkillSuggestion />
          {isPremium && <UpcomingCircleSession />}
        </div>

        <div className="mb-6">
          <FavoritesSection />
        </div>

        <WeeklyCheckinPrompt />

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
    </div>
  );
}
