import { useEffect, useMemo, useRef, useState } from 'react';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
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
} from '@/components/dashboard';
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
import { AllToolsHub } from '@/components/tools/AllToolsHub';
import {
  BookOpen,
  Wind,
  LayoutGrid,
  Wrench,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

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
    id: 'tracks',
    icon: <LayoutGrid className="h-5 w-5" />,
    label: 'Guided tracks',
    description: 'Structured therapy programmes',
    to: '/tracks',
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
    description: 'Immediate help & crisis resources',
    to: '/emergency-calm',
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

// ─── Mood trend helper ──────────────────────────────────────────────────────
function getMoodTrend(checkIns: { mood_int: number; created_at: string }[]) {
  if (checkIns.length < 3) return { label: 'Building baseline', color: 'text-muted-foreground' };
  const recent = checkIns.slice(-3).map((c) => c.mood_int);
  const older = checkIns.slice(-6, -3).map((c) => c.mood_int);
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  if (older.length === 0) return { label: 'Tracking mood', color: 'text-muted-foreground' };
  const diff = avg(recent) - avg(older);
  if (diff > 0.4) return { label: 'Improving ↑', color: 'text-green-600 dark:text-green-400' };
  if (diff < -0.4) return { label: 'Needs attention', color: 'text-amber-600 dark:text-amber-400' };
  return { label: 'Stable', color: 'text-primary' };
}

// ─── 7-day dot heatmap ──────────────────────────────────────────────────────
function WeekDots({ checkIns }: { checkIns: { created_at: string }[] }) {
  const dots = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toDateString();
    const active = checkIns.some((c) => new Date(c.created_at).toDateString() === dateStr);
    return { key: i, active };
  });

  return (
    <div className="flex items-center gap-1.5">
      {dots.map(({ key, active }) => (
        <div
          key={key}
          className={`w-2.5 h-2.5 rounded-full transition-colors ${
            active ? 'bg-primary' : 'bg-muted'
          }`}
        />
      ))}
    </div>
  );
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

  const { data: dashboardData, isLoading: dataLoading } = useDashboardData();

  const checkIns = dashboardData?.checkIns || [];
  const hasRiskFlag = dashboardData?.hasRiskFlag || false;
  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const lastCheckInDaysAgo = useMemo(
    () => calculateLastCheckInDaysAgo(checkIns, todayCheckedIn),
    [checkIns, todayCheckedIn]
  );

  useEffect(() => {
    if (!authLoading && !user) { navigate('/auth'); return; }
    if (!authLoading && profile && !profile.onboarding_completed) { navigate('/onboarding'); return; }
  }, [user, profile, authLoading, navigate]);

  const { streak: currentStreak } = calculateStreakWithShield(checkIns);
  const milestone = getStreakMilestone(currentStreak);
  const moodTrend = useMemo(() => getMoodTrend(checkIns), [checkIns]);

  const todaysFocus = useMemo(
    () => getTodaysFocus(profile?.onboarding_goals || []),
    [profile?.onboarding_goals]
  );

  // Check if user has used a tool today
  const hasUsedToolToday = useMemo(() => {
    const lastToolDate = localStorage.getItem('last_tool_date');
    return lastToolDate === new Date().toDateString();
  }, []);

  // Smart next step
  const getNextStep = () => {
    if (!todayCheckedIn) {
      return { label: "Complete today's check-in", sub: 'Takes 2 minutes', to: '/check-in', action: null };
    }
    if (!hasUsedToolToday) {
      return { label: 'Thought challenge exercise', sub: 'Recommended · 3 min', to: null, action: () => setToolsOpen(true) };
    }
    return { label: 'Open your journal', sub: 'Reflect on today', to: '/journal', action: null };
  };

  const nextStep = getNextStep();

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

  const getSubtitle = () => {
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
          className="relative w-full bg-primary/8 pt-8 pb-6 px-5 mb-0 text-left"
          style={{ borderRadius: '0 0 50% 50% / 0 0 40% 40%' }}
        >
          <div className="w-full max-w-lg">
            <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
            {userRole === 'therapist' && <TherapistConsoleBanner />}
            {user && (
              <PageErrorBoundary>
                <TherapistConnectionBanner userId={user.id} />
              </PageErrorBoundary>
            )}

            {/* Greeting */}
            <div className="mt-1 mb-6 text-left w-full">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
                {getGreeting()}{profile.nickname ? `, ${profile.nickname}` : ''}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{getSubtitle()}</p>

              {/* Streak — professional, not gamified */}
              {currentStreak > 0 && (
                <p className="mt-1.5 text-xs text-muted-foreground font-medium tracking-wide">
                  Consistency · {currentStreak} day{currentStreak !== 1 ? 's' : ''} streak
                  {milestone && currentStreak >= 7 && (
                    <Sparkles className="inline h-3 w-3 ml-1 text-primary" />
                  )}
                </p>
              )}
            </div>

            {/* Today's focus */}
            <div className="mb-4 pt-4 border-t border-border/30">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-1.5">
                Today's focus
              </p>
              <p className="text-sm text-foreground/80 leading-relaxed">
                {todaysFocus}
              </p>
            </div>

            {/* Recommended next step — always visible */}
            <div className="bg-card rounded-2xl shadow-sm border border-border/40 p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-base">💡</span>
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

        <div className="container mx-auto max-w-lg px-5">

          {/* ── LAYER 2: PROGRESS ────────────────────────────────────────── */}
          <section className="mt-4 mb-6" aria-label="Your progress">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">Your progress</h2>
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground -mr-2 h-7" onClick={() => setReportOpen(true)}>
                <span className="flex items-center gap-1">Full report <ChevronRight className="h-3 w-3" /></span>
              </Button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {/* Streak */}
              <div className="bg-card rounded-xl border border-border/40 p-3 text-center">
                <div className="text-xl font-bold text-foreground leading-none mb-0.5">
                  {currentStreak > 0 ? currentStreak : '—'}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
                  Day streak
                </div>
              </div>

              {/* Total check-ins */}
              <div className="bg-card rounded-xl border border-border/40 p-3 text-center">
                <div className="text-xl font-bold text-foreground leading-none mb-0.5">
                  {checkIns.length}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
                  Check-ins
                </div>
              </div>

              {/* Mood trend */}
              <div className="bg-card rounded-xl border border-border/40 p-3 text-center">
                <div className={`text-xs font-bold leading-none mb-0.5 ${moodTrend.color}`}>
                  {moodTrend.label.split(' ')[0]}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
                  Mood
                </div>
              </div>
            </div>

            {/* 7-day dot strip */}
            <div className="bg-card rounded-xl border border-border/40 px-4 py-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Last 7 days</span>
              <WeekDots checkIns={checkIns} />
              <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </section>

          {/* ── LAYER 3: BETWEEN-SESSION SUPPORT ─────────────────────────── */}
          <section className="mb-8" aria-label="Between-session support">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-3">
              Between-session support
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {SUPPORT_TILES.map((tile) => {
                const tileClass = `group bg-card rounded-xl border border-border/40 p-4 flex flex-col gap-2 hover:border-primary/40 hover:bg-primary/5 transition-colors text-left ${
                  tile.id === 'journal' ? 'col-span-2' : ''
                }`;
                const inner = (
                  <>
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
                      {tile.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground leading-tight">{tile.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{tile.description}</p>
                    </div>
                  </>
                );
                if (tile.id === 'tools') {
                  return (
                    <button key={tile.id} onClick={() => setToolsOpen(true)} className={tileClass}>
                      {inner}
                    </button>
                  );
                }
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

          {user && (
            <PageErrorBoundary>
              <div className="mb-6">
                <TherapistAssignmentsCard userId={user.id} />
              </div>
            </PageErrorBoundary>
          )}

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
