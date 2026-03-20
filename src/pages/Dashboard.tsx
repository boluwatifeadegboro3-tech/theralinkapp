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
import { getPersonalizedQuote } from '@/data/quotes';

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
  Flame,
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
    label: 'Guided exercises',
    description: 'Evidence-based therapy exercises',
    to: '/progress',
  },
  {
    id: 'crisis',
    icon: <AlertTriangle className="h-5 w-5" />,
    label: 'Crisis support',
    description: 'Immediate help & crisis resources',
    to: '/emergency-calm',
  },
];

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

  const { quote, category } = useMemo(() => {
    const goals = profile?.onboarding_goals || [];
    return getPersonalizedQuote(goals);
  }, [profile?.onboarding_goals]);

  const CATEGORY_EMOJIS: Record<string, string> = {
    anxiety: '🌊', low_mood: '☀️', burnout: '🌿', relationships: '💝',
    self_worth: '✨', clarity: '💡', general: '🌟',
  };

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
    if (currentStreak >= 7) return 'A week of consistent care. Keep going.';
    if (currentStreak >= 3) return 'You\'re building real momentum.';
    if (todayCheckedIn) return 'Great — you\'ve checked in today.';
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
          {/* Risk / therapist banners — low prominence inside hero */}
          <div className="w-full max-w-lg">
            <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
            {userRole === 'therapist' && <TherapistConsoleBanner />}
            {user && (
              <PageErrorBoundary>
                <TherapistConnectionBanner userId={user.id} />
              </PageErrorBoundary>
            )}

            {/* Greeting */}
            <div className="mt-1 mb-4 text-left w-full">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
                {getGreeting()}{profile.nickname ? `, ${profile.nickname}` : ''}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{getSubtitle()}</p>
              {todayCheckedIn && currentStreak > 0 && (
                <p className="mt-2 text-sm font-medium text-primary">
                  🔥 {currentStreak}-day streak{milestone ? ' ✨' : ''} — well done
                </p>
              )}
            </div>

            {/* Daily motivation — inline, minimal */}
            <div className="my-3 pl-4 border-l-2 border-primary/30">
              <p className="text-sm text-foreground/75 italic leading-relaxed">{quote.text}</p>
              <span className="text-xs text-muted-foreground mt-1 block">{CATEGORY_EMOJIS[category] ?? '🌟'}</span>
            </div>

            {/* Check-in card — only shown when not yet checked in today */}
            {!todayCheckedIn && (
              <div className="bg-card rounded-2xl shadow-sm border border-border/40 p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Flame className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm">Today's check-in</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {currentStreak > 0
                        ? `Keep your ${currentStreak}-day streak alive`
                        : 'A few minutes to check in with yourself'}
                    </p>
                  </div>
                  <Button size="sm" asChild>
                    <Link to="/check-in">Start</Link>
                  </Button>
                </div>
              </div>
            )}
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
