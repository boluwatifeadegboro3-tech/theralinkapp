import { useEffect, useMemo, useRef, useState } from 'react';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useSubscription } from '@/hooks/useSubscription';
import { useDashboardData, calculateTodayCheckedIn, calculateLastCheckInDaysAgo } from '@/hooks/useDashboardData';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

import { calculateStreakWithShield } from '@/lib/streakShield';
import { getStreakMilestone } from '@/lib/streakUtils';
import { useTheraMoment } from '@/components/feedback/TheraMoment';

import {
  DashboardHeader,
  WelcomeBackModal,
  FirstVisitWalkthrough,
  TrendChart,
  TrendChartSkeleton,
} from '@/components/dashboard';
import { MoodSparkline } from '@/components/dashboard/MoodSparkline';
import { AppTour } from '@/components/onboarding/AppTour';
import { GettingStartedChecklist } from '@/components/onboarding/GettingStartedChecklist';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { SpiralSessionModal } from '@/components/emergency/spiral-v2/SpiralSessionModal';

import { TherapistConnectionBanner, TherapistAssignmentsCard } from '@/components/therapist';
import { TherapistConsoleBanner } from '@/components/dashboard/TherapistConsoleBanner';
import { MyTherapistCard } from '@/components/client';
import { SubscriptionSuccessModal } from '@/components/subscription';
import { InstallPrompt } from '@/components/InstallPrompt';
import { RiskFlagWarning } from '@/components/dashboard/RiskFlagWarning';
import { ProgressReportGenerator } from '@/components/reports';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { AllToolsHub } from '@/components/tools/AllToolsHub';
import {
  BookOpen,
  Wind,
  Wrench,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { FeatureInfo } from '@/components/ui/feature-info';

// ─── Support tile definitions ──────────────────────────────────────────────
interface SupportTile {
  id: string;
  icon: React.ReactNode;
  label: string;
  description: string;
  to: string;
}

const SUPPORT_TILES: SupportTile[] = [
  {
    id: 'journal',
    icon: <BookOpen className="h-5 w-5" />,
    label: 'Journal',
    description: 'Reflect and view past entries',
    to: '/journal',
  },
  {
    id: 'regulate',
    icon: <Wind className="h-5 w-5" />,
    label: 'Regulate emotions',
    description: 'Breathing, grounding & calming',
    to: '/emergency-calm',
  },
  {
    id: 'thera',
    icon: <MessageCircle className="h-5 w-5" />,
    label: 'Chat with Thera',
    description: '24/7 support from your AI companion',
    to: '/support-chat',
  },
  {
    id: 'tools',
    icon: <Wrench className="h-5 w-5" />,
    label: 'Therapeutic Tools',
    description: 'Evidence-based therapy exercises',
    to: '/tools',
  },
  {
    id: 'crisis',
    icon: <AlertTriangle className="h-5 w-5" />,
    label: 'Crisis support',
    description: 'Emergency lines & crisis resources',
    to: '/get-help',
  },
];

// ─── Today's focus prompts ──────────────────────────────────────────────────
const FOCUS_PROMPTS: Record<string, string[]> = {
  anxiety: [
    'Notice what triggered worry today and how your body responded.',
    'Identify one anxious thought you had. Was it based on fact or assumption?',
    'When did you feel most tense today? What was happening around you?',
  ],
  burnout: [
    'Identify one boundary you upheld today — or one you wish you had.',
    'What drained your energy most today, and what helped restore it?',
    'Notice any moment today where you put yourself last. What drove that?',
  ],
  low_mood: [
    'What was one small thing that felt manageable today?',
    'Notice any automatic negative thoughts. Were they accurate?',
    'What would you say to a friend feeling exactly how you feel right now?',
  ],
  relationships: [
    'Reflect on one interaction today — what went well, what felt hard?',
    'Did you communicate a need today? If not, what stopped you?',
    'Notice any moment where you felt misunderstood. What did you need?',
  ],
  self_worth: [
    'What did you do today that you don\'t give yourself credit for?',
    'Notice any self-critical thoughts. Rewrite one in a compassionate tone.',
    'When did you feel most like yourself today?',
  ],
  clarity: [
    'What decision are you avoiding? What\'s the fear underneath it?',
    'Identify one area of your life that feels uncertain. What would help?',
    'What values guided your choices today?',
  ],
  general: [
    'What challenged you emotionally today, and how did you handle it?',
    'Notice one moment where you responded differently than you expected.',
    'What would you want to process further with your therapist this week?',
  ],
};

function getTodaysFocus(goals: string[]): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const key = goals.find((g) => FOCUS_PROMPTS[g]) || 'general';
  const prompts = FOCUS_PROMPTS[key];
  return prompts[dayOfYear % prompts.length];
}

// ─── Daily motivation prompts (mood-tiered) ─────────────────────────────────
const MOOD_MOTIVATIONS: Record<string, string[]> = {
  low: [
    "It's okay to not be okay. You showed up — that matters.",
    "Be gentle with yourself. You're doing the best you can.",
    "You don't have to fix everything today. Just breathe.",
    "Healing is not linear. Every small step matters.",
    "You've survived 100% of your worst days. You're stronger than you think.",
  ],
  stressed: [
    "Pause. Breathe. You don't have to solve everything right now.",
    "Tension is who you think you should be. Relaxation is who you are.",
    "One thing at a time. That's enough.",
    "Your body is asking for a moment. Give it one.",
    "Stress is a signal, not a sentence. Listen to what it's telling you.",
  ],
  good: [
    "Great energy today — channel it into something meaningful.",
    "Growth happens between sessions too. Keep building.",
    "This momentum is proof your work is paying off.",
    "Your consistency is creating real change. Keep going.",
    "Use this clarity to explore something new today.",
  ],
  neutral: [
    "Every check-in is evidence that you're choosing yourself.",
    "Progress in therapy is rarely linear — and that's completely normal.",
    "Showing up, even on hard days, is the work.",
    "Awareness is the first step. You're already doing it.",
    "Small, consistent steps create lasting change.",
    "Your emotions are data, not verdicts.",
    "Reaching out for support is a sign of strength, not weakness.",
    "Naming what you feel is a clinical skill. You're practising it.",
    "Every honest reflection moves you forward.",
    "You're building emotional resilience one day at a time.",
  ],
};

function getDailyMotivation(tier: string = 'neutral'): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const pool = MOOD_MOTIVATIONS[tier] || MOOD_MOTIVATIONS.neutral;
  return pool[dayOfYear % pool.length];
}

// ─── Main ──────────────────────────────────────────────────────────────────
export default function Dashboard() {
  usePageMeta(PAGE_META.dashboard);
  const { t: tCommon } = useTranslation('common');
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { trigger: triggerThera } = useTheraMoment();
  const [spiralOpen, setSpiralOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [trendOpen, setTrendOpen] = useState(true);

  const { data: dashboardData, isLoading: dataLoading } = useDashboardData();

  const checkIns = dashboardData?.checkIns || [];
  const previousWeekCheckIns = dashboardData?.previousWeekCheckIns || [];
  const hasRiskFlag = dashboardData?.hasRiskFlag || false;
  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const lastCheckInDaysAgo = useMemo(
    () => calculateLastCheckInDaysAgo(checkIns, todayCheckedIn),
    [checkIns, todayCheckedIn]
  );

  useEffect(() => {
    if (!authLoading && !user) { navigate('/auth'); return; }
    if (!authLoading && profile && !profile.onboarding_completed) {
      // Therapist applicants must skip the client onboarding flow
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

  const { streak: currentStreak } = calculateStreakWithShield(checkIns);
  const milestone = getStreakMilestone(currentStreak);
  

  const todaysFocus = useMemo(
    () => getTodaysFocus(profile?.onboarding_goals || []),
    [profile?.onboarding_goals]
  );

  // Latest check-in mood/stress for mood-aware logic
  const latestCheckIn = checkIns.length > 0 ? checkIns[checkIns.length - 1] : null;
  const lastMood = latestCheckIn?.mood_int ?? null;
  const lastStress = latestCheckIn?.stress_int ?? null;

  // Centralized mood tier
  type MoodTier = 'low' | 'stressed' | 'good' | 'neutral';
  const moodTier: MoodTier =
    (lastMood !== null && lastMood <= 4) ? 'low' :
    (lastStress !== null && lastStress >= 7) ? 'stressed' :
    (lastMood !== null && lastMood >= 7 && (lastStress === null || lastStress <= 3)) ? 'good' :
    'neutral';

  // Mood-aware focus icon
  const moodIcon: Record<MoodTier, string> = { low: '🫂', stressed: '🌊', good: '🌱', neutral: '💡' };

  // Mood-aware hero gradient
  const heroGradient: Record<MoodTier, string> = {
    low: 'from-blue-500/20 via-blue-400/10 to-sky-300/15',
    stressed: 'from-blue-500/20 via-blue-400/10 to-sky-300/15',
    good: 'from-emerald-500/20 via-green-400/10 to-teal-300/15',
    neutral: 'from-primary/25 via-primary/15 to-accent/20',
  };

  // Mood-aware support tile ordering
  const orderedSupportTiles = useMemo(() => {
    if (moodTier === 'low' || moodTier === 'stressed') {
      const order = ['regulate', 'crisis', 'thera', 'journal', 'tools'];
      return [...SUPPORT_TILES].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    if (moodTier === 'good') {
      const order = ['journal', 'tools', 'thera', 'regulate', 'crisis'];
      return [...SUPPORT_TILES].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    }
    return SUPPORT_TILES;
  }, [moodTier]);

  const dailyMotivation = useMemo(() => getDailyMotivation(moodTier), [moodTier]);
  const hasUsedToolToday = useMemo(() => {
    const lastToolDate = localStorage.getItem('last_tool_date');
    return lastToolDate === new Date().toDateString();
  }, []);

  // Mood-aware next step
  const getNextStep = () => {
    if (!todayCheckedIn) {
      return { label: "Complete today's check-in", sub: 'Takes 2 minutes', to: '/check-in', action: null };
    }
    if (lastMood !== null && lastMood <= 4 || lastStress !== null && lastStress >= 7) {
      return { label: 'Try a 2-minute reset', sub: 'Breathing exercise · calming', to: '/emergency-calm', action: null };
    }
    if (!hasUsedToolToday) {
      return { label: 'Thought challenge exercise', sub: 'Recommended · 3 min', to: null, action: () => setToolsOpen(true) };
    }
    if (lastMood !== null && lastMood >= 7) {
      return { label: 'Explore a new skill', sub: 'Build on your momentum', to: '/tools', action: null };
    }
    return { label: 'Open your journal', sub: 'Reflect on today', to: '/journal', action: null };
  };

  const nextStep = getNextStep();

  // Determine if "regulate" tile should be emphasized
  const emphasizeRegulate = todayCheckedIn && (
    (lastMood !== null && lastMood <= 4) || (lastStress !== null && lastStress >= 7)
  );

  // Thera streak milestones
  const firedStreakRef = useRef(0);
  useEffect(() => {
    if (currentStreak === 0 || dataLoading) return;
    const milestones = [3, 7, 14, 30] as const;
    for (const m of [...milestones].reverse()) {
      if (currentStreak >= m && firedStreakRef.current < m) {
        firedStreakRef.current = m;
        triggerThera(`streak_${m}` as `streak_${typeof m}`);
        break;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStreak, dataLoading]);

  const handleSignOut = async () => { await signOut(); navigate('/auth'); };

  // Greeting text
  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = profile?.nickname || null;

  const getSubtitle = () => {
    if (moodTier === 'low') return "It's okay to take things slowly today.";
    if (moodTier === 'stressed') return "Let's start with something calming.";
    if (moodTier === 'good') return "Great energy today — let's build on it.";
    if (todayCheckedIn) return "You've checked in today.";
    if (currentStreak >= 7) return 'A week of consistent care. Keep going.';
    if (currentStreak >= 3) return "You're building real momentum.";
    return 'Consistency builds emotional stability.';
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

      <main id="main-content" className="flex-1" role="main" aria-label="Dashboard content">

        {/* ── LAYER 1: HERO ARCH ──────────────────────────────────────────── */}
        <div
          className={`relative w-full bg-gradient-to-br ${heroGradient[moodTier]} pt-8 pb-6 px-5 md:pl-12 mb-0 text-left`}
          style={{ borderRadius: '0 0 50% 50% / 0 0 40% 40%' }}
        >
          <div className="w-full max-w-lg md:mx-0">
            <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
            {userRole === 'therapist' && <TherapistConsoleBanner />}
            {user && (
              <PageErrorBoundary>
                <TherapistConnectionBanner userId={user.id} />
              </PageErrorBoundary>
            )}

            {/* Greeting */}
            <div className="mt-1 mb-6 text-left w-full">
              <h1 className="font-display font-light text-3xl md:text-4xl text-foreground leading-[1.1] tracking-tight">
                {getGreeting()}{displayName ? <>, <em className="not-italic text-primary font-normal">{displayName}</em></> : ''}
              </h1>
              <p className="mt-2 text-sm font-sans text-muted-foreground">{getSubtitle()}</p>

              {/* Streak — professional, not gamified */}
              {currentStreak > 0 && (
                <p className="mt-1.5 text-xs text-muted-foreground font-medium tracking-wide">
                  Consistency · {currentStreak} day{currentStreak !== 1 ? 's' : ''} streak
                  {milestone && currentStreak >= 7 && (
                    <Sparkles className="inline h-3 w-3 ml-1 text-primary" />
                  )}
                </p>
              )}

              {/* Mood sparkline + weekly count */}
              <div className="mt-2">
                <MoodSparkline checkIns={checkIns} />
              </div>
            </div>

            {/* Today's focus */}
            <div className="mb-4 pt-4 border-t border-border/30">
              <div className="flex items-center gap-1.5 mb-1.5">
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  Today's focus
                </p>
                <FeatureInfo info="A personalised reflection prompt based on your therapy goals, refreshed daily." />
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {todaysFocus}
              </p>
            </div>

            {/* Recommended next step — mood-aware */}
            <div className="bg-card rounded-2xl shadow-sm border border-border/40 p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                  <span className="text-base">{moodIcon[moodTier]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm leading-tight">
                    {nextStep.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{nextStep.sub}</p>
                </div>
                {nextStep.action ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="shrink-0 text-primary"
                    onClick={() => {
                      localStorage.setItem('last_tool_date', new Date().toDateString());
                      nextStep.action!();
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" className="shrink-0 text-primary" asChild>
                    <Link to={nextStep.to!}>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container max-w-lg md:ml-0 md:mr-auto px-5 md:pl-12">

          {/* ── LAYER 2: DAILY MOTIVATION ────────────────────────────────── */}
          <section className="mt-5 mb-6 flex flex-col gap-3" aria-label="Your daily support">
            <div className="bg-primary/12 border border-primary/25 rounded-2xl px-4 py-4">
              <div className="flex items-center gap-1.5 mb-1.5">
                <p className="text-[10px] font-semibold text-primary uppercase tracking-widest">
                  Today's motivation
                </p>
                <FeatureInfo info="A daily affirmation drawn from evidence-based therapeutic principles." />
              </div>
              <p className="text-sm text-foreground/85 leading-relaxed italic">
                "{dailyMotivation}"
              </p>
            </div>
          </section>

          {/* ── LAYER 2.5: THERAPIST ASSIGNMENTS (moved up) ──────────────── */}
          {user && (
            <PageErrorBoundary>
              <div className="mb-6">
                <TherapistAssignmentsCard userId={user.id} />
              </div>
            </PageErrorBoundary>
          )}

          {/* ── LAYER 2.75: 7-DAY TREND CHART (collapsible) ──────────────── */}
          {checkIns.length > 0 && (
            <Collapsible open={trendOpen} onOpenChange={setTrendOpen} className="mb-6">
              <CollapsibleTrigger className="flex items-center justify-between w-full group">
                <h2 className="text-sm font-bold text-primary uppercase tracking-wide">
                  7-day trend
                </h2>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${trendOpen ? 'rotate-180' : ''}`} />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-3">
                {dataLoading ? (
                  <TrendChartSkeleton />
                ) : (
                  <TrendChart checkIns={checkIns} previousWeekCheckIns={previousWeekCheckIns} />
                )}
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* ── LAYER 3: BETWEEN-SESSION SUPPORT ─────────────────────────── */}
          <section className="mb-8" aria-label="Between-session support">
            <div className="flex items-center gap-1.5 mb-3">
              <h2 className="text-sm font-bold text-primary uppercase tracking-wide">
                Between-session support
              </h2>
              <FeatureInfo info="Tools and resources to help you regulate, reflect, and connect between your therapy sessions." />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {orderedSupportTiles.map((tile) => {
                const isEmphasized = emphasizeRegulate && tile.id === 'regulate';
                const tileClass = `group bg-card rounded-xl border p-4 flex flex-col gap-2 hover:border-primary/40 hover:bg-primary/5 transition-colors text-left ${
                  tile.id === 'journal' ? 'col-span-2' : ''
                } ${isEmphasized ? 'border-primary/50 bg-primary/8 ring-1 ring-primary/20' : 'border-border/40'}`;
                const inner = (
                  <>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      isEmphasized ? 'bg-primary/25 text-primary' : 'bg-primary/15 text-primary group-hover:bg-primary/25'
                    }`}>
                      {tile.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground leading-tight">{tile.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{tile.description}</p>
                    </div>
                  </>
                );
                return (
                  <Link key={tile.id} to={tile.to} className={tileClass}>
                    {inner}
                  </Link>
                );
              })}
            </div>

            {/* Therapeutic Tools Modal */}
            <Dialog open={toolsOpen} onOpenChange={setToolsOpen}>
              <DialogContent className="max-w-lg w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Therapeutic Tools</DialogTitle>
                </DialogHeader>
                <AllToolsHub />
              </DialogContent>
            </Dialog>
          </section>

          {/* ── LAYER 4: THERAPIST (conditional) ─────────────────────────── */}
          <div className="mb-4">
            <MyTherapistCard />
          </div>

        </div>

        {/* Modals & overlays */}
        <WelcomeBackModal lastCheckInDaysAgo={lastCheckInDaysAgo} todayCheckedIn={todayCheckedIn} />

        {/* Full Report Modal */}
        <Dialog open={reportOpen} onOpenChange={setReportOpen}>
          <DialogContent className="max-w-lg w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Your Progress Report</DialogTitle>
            </DialogHeader>
            <ProgressReportGenerator userName={profile?.nickname || 'User'} />
          </DialogContent>
        </Dialog>
      </main>

      <FirstVisitWalkthrough />
      <AppTour />
      <GettingStartedChecklist />
      <MobileBottomNav />
      <EmergencyRegulationButton />
      <SpiralSessionModal open={spiralOpen} onOpenChange={setSpiralOpen} />
      <InstallPrompt />
    </div>
  );
}
