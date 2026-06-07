import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo } from '@/hooks/useDashboardData';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { calculateStreakWithShield } from '@/lib/streakShield';
import { useTheraMoment } from '@/components/feedback/TheraMoment';

import { DashboardHeader, WelcomeBackModal, FirstVisitWalkthrough } from '@/components/dashboard';
import { AppScrollContainer } from '@/components/layout/AppScrollContainer';
import { Week4ReflectionModal } from '@/components/dashboard/Week4ReflectionModal';
import { UpdateExperiencesPrompt } from '@/components/profile/UpdateExperiencesPrompt';
import { HeroGreeting } from '@/components/dashboard/HeroGreeting';
import { MoodQuickCard } from '@/components/dashboard/MoodQuickCard';
import { FocusAreasMiniCard } from '@/components/dashboard/FocusAreasMiniCard';
import { RecentCheckinsMiniCard } from '@/components/dashboard/RecentCheckinsMiniCard';
import { SectionHeader } from '@/components/dashboard/SectionHeader';
import { BetweenSessionGrid } from '@/components/dashboard/BetweenSessionGrid';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';
import { RiskFlagWarning } from '@/components/dashboard/RiskFlagWarning';

import { AppTour } from '@/components/onboarding/AppTour';
import { JourneyPill } from '@/components/dashboard/JourneyPill';
import { TodaysPlanCard } from '@/components/dashboard/TodaysPlanCard';
import { WelcomeCard } from '@/components/dashboard/WelcomeCard';
import { WeeklyRecapCard } from '@/components/dashboard/WeeklyRecapCard';
import { TherapistSuggestionCard } from '@/components/dashboard/TherapistSuggestionCard';
import { Day14RecheckModal } from '@/components/dashboard/Day14RecheckModal';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2/SpiralSessionModal';
import { TherapistConnectionBanner } from '@/components/therapist';
import { MyTherapistCard } from '@/components/client';
import { SubscriptionSuccessModal } from '@/components/subscription';
import { InstallPrompt } from '@/components/InstallPrompt';
import { getPersonalizedQuote } from '@/data/quotes';

export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { trigger: triggerThera } = useTheraMoment();
  const [spiralOpen, setSpiralOpen] = useState(false);

  const { data: dashboardData } = useDashboardData();
  const checkIns = dashboardData?.checkIns || [];
  const hasRiskFlag = dashboardData?.hasRiskFlag || false;
  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const lastCheckInDaysAgo = useMemo(
    () => calculateLastCheckInDaysAgo(checkIns, todayCheckedIn),
    [checkIns, todayCheckedIn]
  );

  // Auth gating + onboarding redirect
  useEffect(() => {
    if (!authLoading && !user) { navigate('/auth'); return; }
    if (!authLoading && profile && !profile.onboarding_completed) {
      let cancelled = false;
      (async () => {
        const { data } = await supabase
          .from('therapist_applications')
          .select('status')
          .eq('user_id', user!.id)
          .order('submitted_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (cancelled) return;
        if (data) {
          if (data.status === 'approved') navigate('/therapist');
          else navigate('/therapist-pending');
        } else {
          navigate('/onboarding');
        }
      })();
      return () => { cancelled = true; };
    }
  }, [user, profile, authLoading, navigate]);

  // Streak milestone fireworks (kept from previous implementation)
  const { streak: currentStreak } = calculateStreakWithShield(checkIns);
  const firedStreakRef = useRef(0);
  useEffect(() => {
    if (currentStreak === 0) return;
    const milestones = [3, 7, 14, 30] as const;
    for (const m of [...milestones].reverse()) {
      if (currentStreak >= m && firedStreakRef.current < m) {
        firedStreakRef.current = m;
        triggerThera(`streak_${m}` as `streak_${typeof m}`);
        break;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStreak]);

  const handleSignOut = async () => { await signOut(); navigate('/auth'); };

  // Daily quote — pulled from existing personalized-quote module
  const { quote } = useMemo(
    () => getPersonalizedQuote(profile?.onboarding_goals || []),
    [profile?.onboarding_goals]
  );

  // Prevent dashboard flash for therapist applicants while Auth.tsx resolves
  // their post-auth route (therapist_applications lookup is async).
  const therapistIntent = (() => {
    try { return localStorage.getItem('theralink_role_intent') === 'therapist'; } catch { return false; }
  })();
  const isTherapistRole = userRole === 'therapist' || userRole === 'admin';

  if (authLoading || !profile || (therapistIntent && !isTherapistRole && !profile.onboarding_completed)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{tCommon('actions.loading')}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <SubscriptionSuccessModal />


      <DashboardHeader
        userRole={userRole}
        hasOrganization={!!profile?.organization_id}
        onSignOut={handleSignOut}
        nickname={profile?.nickname}
      />

      <AppScrollContainer id="main-content" className="">
        <div className="max-w-6xl mx-auto w-full px-5 md:px-8 pt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:items-start">
          {/* Primary column */}
          <div className="space-y-5 min-w-0">
            <div className="space-y-2">
              <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
              {user && (
                <PageErrorBoundary>
                  <TherapistConnectionBanner userId={user.id} />
                </PageErrorBoundary>
              )}
              <UpdateExperiencesPrompt />
              <WelcomeCard />
              {(() => {
                const createdAt = (profile as any)?.created_at ? new Date((profile as any).created_at).getTime() : Date.now();
                const daysSinceSignup = (Date.now() - createdAt) / (1000 * 60 * 60 * 24);
                return daysSinceSignup < 1 ? <JourneyPill /> : <TodaysPlanCard />;
              })()}
            </div>

            {/* Greeting */}
            <HeroGreeting nickname={profile?.nickname || null} checkIns={checkIns} />

            {/* Mid grid: Mood · Focus · Recents */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <MoodQuickCard todayCheckedIn={todayCheckedIn} />
              <FocusAreasMiniCard />
              <RecentCheckinsMiniCard checkIns={checkIns as any} />
            </div>

            {/* Crisis row */}
            <div className="space-y-2">
              <p className="eyebrow" style={{ color: '#4a7c6a' }}>If you're in crisis</p>
              <EmergencyRegulationButton variant="inline" />
            </div>

            {/* Right now (Moments) */}
            <RightNowSection />

            {/* Between-session support */}
            <BetweenSessionSection />

            {/* Secondary surfaces below the fold on mobile */}
            <div className="lg:hidden space-y-3">
              <WeeklyRecapCard />
              <TherapistSuggestionCard />
            </div>

            {/* Daily reflection */}
            <div
              className="rounded-[20px] p-6 text-center"
              style={{ background: 'linear-gradient(135deg, #f5ede8 0%, #f0ece0 100%)' }}
            >
              <p className="eyebrow mb-3" style={{ color: '#4a7c6a' }}>Daily reflection</p>
              <p className="font-display italic text-xl md:text-2xl leading-snug" style={{ color: '#b8975a' }}>
                "{quote.text}"
              </p>
            </div>

            <MyTherapistCard />
          </div>

          {/* Sidebar (desktop only) — secondary content, never competing for the primary action */}
          <aside className="hidden lg:block space-y-4 lg:sticky lg:top-4 lg:self-start">
            <WeeklyRecapCard />
            <TherapistSuggestionCard />
          </aside>
        </div>
        <Day14RecheckModal />
      </AppScrollContainer>


      {/* Modals & overlays — preserved exactly */}
      <WelcomeBackModal lastCheckInDaysAgo={lastCheckInDaysAgo} todayCheckedIn={todayCheckedIn} />
      <Week4ReflectionModal />
      <FirstVisitWalkthrough />
      <AppTour />
      <MobileBottomNav />
      
      <SpiralSessionModal open={spiralOpen} onOpenChange={setSpiralOpen} />
      <InstallPrompt />
      
    </div>
  );
}

function RightNowSection() {
  const [showAll, setShowAll] = useState(false);
  const total = (MomentsGrid as any).total as number;
  const canToggle = total > 6;
  return (
    <section>
      <SectionHeader
        label="Right now"
        subtitle="It's okay to just tap."
        showAll={showAll}
        onToggle={() => setShowAll((v) => !v)}
        canToggle={canToggle}
      />
      <MomentsGrid hideHeader limit={showAll || !canToggle ? undefined : 6} />
    </section>
  );
}

function BetweenSessionSection() {
  const [showAll, setShowAll] = useState(false);
  const total = (BetweenSessionGrid as any).total as number;
  const canToggle = total > 6;
  return (
    <section>
      <SectionHeader
        label="Between-session support"
        showAll={showAll}
        onToggle={() => setShowAll((v) => !v)}
        canToggle={canToggle}
      />
      <BetweenSessionGrid hideHeader limit={showAll || !canToggle ? undefined : 6} />
    </section>
  );
}
