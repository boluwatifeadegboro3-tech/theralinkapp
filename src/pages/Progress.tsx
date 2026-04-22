import { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useSubscription } from '@/hooks/useSubscription';
import { useDashboardData, calculateTodayCheckedIn } from '@/hooks/useDashboardData';
import { useGrowthData } from '@/hooks/useGrowthData';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import { TrendChart } from '@/components/dashboard/TrendChart';
import { PatternInsights } from '@/components/dashboard/PatternInsights';
import { FeelingTagBreakdown } from '@/components/growth/FeelingTagBreakdown';
import { ArrowLeft, Activity, TrendingUp, Calendar, Lightbulb, BookOpen, BarChart2, ChevronRight } from 'lucide-react';
import { SuggestedFocusToday } from '@/components/progress/SuggestedFocusToday';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { differenceInDays, format, subDays } from 'date-fns';

// ─── Helper: mood trend label ─────────────────────────────────────────────────
function getMoodTrendLabel(checkIns: { mood_int: number; created_at: string }[]): {
  label: string;
  direction: 'up' | 'down' | 'stable';
  color: string;
} {
  if (checkIns.length < 4) return { label: 'Building baseline', direction: 'stable', color: 'text-muted-foreground' };
  const recent = checkIns.slice(-4).map(c => c.mood_int);
  const older = checkIns.slice(-8, -4).map(c => c.mood_int);
  if (older.length === 0) return { label: 'Tracking', direction: 'stable', color: 'text-muted-foreground' };
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const diff = avg(recent) - avg(older);
  if (diff > 0.4) return { label: 'Improving ↑', direction: 'up', color: 'text-green-600 dark:text-green-400' };
  if (diff < -0.4) return { label: 'Declining ↓', direction: 'down', color: 'text-amber-600 dark:text-amber-400' };
  return { label: 'Stable →', direction: 'stable', color: 'text-primary' };
}

function getConsistencyLabel(checkIns: { created_at: string }[]): { label: string; sub: string } {
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - i);
    return d.toDateString();
  });
  const activeDays = last7.filter(d => checkIns.some(c => new Date(c.created_at).toDateString() === d)).length;
  if (activeDays >= 6) return { label: 'Excellent', sub: `${activeDays}/7 days` };
  if (activeDays >= 4) return { label: 'Good', sub: `${activeDays}/7 days` };
  if (activeDays >= 2) return { label: 'Building', sub: `${activeDays}/7 days` };
  return { label: 'Getting started', sub: `${activeDays}/7 days` };
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ icon, title, info, children }: { icon: React.ReactNode; title: string; info?: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <div className="text-primary">{icon}</div>
        <h2 className="eyebrow">{title}</h2>
        {info && <FeatureInfo info={info} />}
      </div>
      {children}
    </section>
  );
}

// ─── Stat pill ────────────────────────────────────────────────────────────────
function StatPill({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="bg-card border border-border/40 rounded-xl p-3 flex flex-col gap-0.5">
      <span className={`text-sm font-semibold leading-tight ${valueClass || 'text-foreground'}`}>{value}</span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  );
}

// ─── Time range toggle ────────────────────────────────────────────────────────
function TimeToggle({ value, onChange }: { value: 7 | 30 | 90; onChange: (v: 7 | 30 | 90) => void }) {
  return (
    <div className="flex gap-1 bg-muted rounded-lg p-0.5 w-fit">
      {([7, 30, 90] as const).map(v => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            value === v ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
          }`}
        >
          {v === 7 ? '7d' : v === 30 ? '30d' : '90d'}
        </button>
      ))}
    </div>
  );
}

export default function Progress() {
  usePageMeta(PAGE_META.dashboard);
  const navigate = useNavigate();
  const { profile, loading: authLoading } = useAuth();
  const { isPremium } = useSubscription();
  const [trendDays, setTrendDays] = useState<7 | 30 | 90>(30);

  const { data: dashboardData, isLoading: dataLoading } = useDashboardData();
  const { data: growthData, isLoading: growthLoading } = useGrowthData(trendDays);

  const checkIns = dashboardData?.checkIns || [];
  const previousWeekCheckIns = dashboardData?.previousWeekCheckIns || [];
  const completions = dashboardData?.completions || [];

  const todayCheckedIn = useMemo(() => calculateTodayCheckedIn(checkIns), [checkIns]);
  const moodTrend = useMemo(() => getMoodTrendLabel(checkIns), [checkIns]);
  const consistency = useMemo(() => getConsistencyLabel(checkIns), [checkIns]);

  const reflectionsCount = useMemo(
    () => checkIns.filter(c => c.reflection_text && c.reflection_text.trim().length > 0).length,
    [checkIns]
  );

  const reflectionRate = checkIns.length > 0
    ? Math.round((reflectionsCount / checkIns.length) * 100)
    : 0;

  const lastActivity = useMemo(() => {
    if (checkIns.length === 0) return 'No activity yet';
    const last = checkIns[checkIns.length - 1];
    const days = differenceInDays(new Date(), new Date(last.created_at));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  }, [checkIns]);

  // Trend chart needs filtered check-ins for the selected time range
  const trendCheckIns = useMemo(() => {
    const cutoff = subDays(new Date(), trendDays);
    return checkIns.filter(c => new Date(c.created_at) >= cutoff);
  }, [checkIns, trendDays]);

  // Session prep: top tags from growth data
  const topTags = growthData?.tagBreakdown?.slice(0, 5) || [];

  // Insights from growth data
  const patterns = growthData?.patterns;
  const insights = growthData?.insights || [];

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
      <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-xl border-b border-card-border">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="font-display font-light text-xl tracking-tight text-foreground">Progress <em className="text-gold not-italic font-light italic">insights</em></h1>
        </div>
      </header>

      <main id="main-content" className="flex-1 container mx-auto max-w-lg px-4 py-5" role="main" aria-label="Progress insights">

        {/* ── Section 1: Overview snapshot ──────────────────────────────── */}
        <Section icon={<Activity className="h-4 w-4" />} title="Overview" info="A snapshot of your emotional stability, check-in consistency, and overall engagement with the app.">
          <div className="grid grid-cols-2 gap-3">
            <StatPill
              label="Emotional stability"
              value={moodTrend.label}
              valueClass={moodTrend.color}
            />
            <StatPill
              label="Check-in consistency"
              value={consistency.label}
              valueClass="text-foreground"
            />
            <StatPill
              label="Reflection completion"
              value={`${reflectionRate}%`}
              valueClass="text-foreground"
            />
            <StatPill
              label="Last activity"
              value={lastActivity}
              valueClass="text-foreground"
            />
          </div>
        </Section>

        {/* ── Section 2: Emotional trends ───────────────────────────────── */}
        <Section icon={<TrendingUp className="h-4 w-4" />} title="Emotional Trends" info="Your mood and stress levels plotted over your selected time range. Trends help you and your therapist see the bigger picture.">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-muted-foreground">Mood &amp; stress over time</p>
                <TimeToggle value={trendDays} onChange={setTrendDays} />
              </div>
              {!dataLoading && (
                <TrendChart
                  checkIns={trendCheckIns}
                  previousWeekCheckIns={previousWeekCheckIns}
                />
              )}
            </CardContent>
          </Card>
        </Section>

        {/* ── Suggested Focus Today ──────────────────────────────────── */}
        <section className="mb-6">
          <SuggestedFocusToday
            checkIns={checkIns}
            completions={completions}
            moodTrend={moodTrend}
            todayCheckedIn={todayCheckedIn}
          />
        </section>

        {/* ── Section 3: Engagement ─────────────────────────────────────── */}
        <Section icon={<Calendar className="h-4 w-4" />} title="Engagement">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border border-border/40 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-foreground">{checkIns.length}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Check-ins</div>
            </div>
            <div className="bg-card border border-border/40 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-foreground">{completions.length}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Exercises</div>
            </div>
            <div className="bg-card border border-border/40 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold text-foreground">{reflectionsCount}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Reflections</div>
            </div>
          </div>
          <div className="mt-3 bg-card border border-border/40 rounded-xl px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Last 7 days active</span>
            <div className="flex gap-1.5">
              {Array.from({ length: 7 }, (_, i) => {
                const d = new Date(); d.setDate(d.getDate() - (6 - i));
                const active = checkIns.some(c => new Date(c.created_at).toDateString() === d.toDateString());
                return <div key={i} className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-primary' : 'bg-muted'}`} />;
              })}
            </div>
          </div>
        </Section>

        {/* ── Section 4: Patterns & insights ───────────────────────────── */}
        <Section icon={<Lightbulb className="h-4 w-4" />} title="Patterns & Insights" info="Emotional patterns drawn from your check-in feeling tags. Spot recurring themes to discuss in your next session.">
          {!growthLoading && growthData?.tagBreakdown && growthData.tagBreakdown.length > 0 ? (
            <div className="space-y-3">
              <FeelingTagBreakdown tagBreakdown={growthData.tagBreakdown} />
              {patterns && insights.length > 0 && (
                <PageErrorBoundary>
                  <PatternInsights checkIns={checkIns.map(c => ({ ...c, feeling_tags: c.feeling_tags ?? null }))} />
                </PageErrorBoundary>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="py-6 text-center">
                <p className="text-sm text-muted-foreground">Complete more check-ins to reveal patterns.</p>
              </CardContent>
            </Card>
          )}
        </Section>

        {/* ── Section 5: Session preparation ───────────────────────────── */}
        <Section icon={<BookOpen className="h-4 w-4" />} title="Session Preparation" info="A summary of your recent emotional themes to bring to your next therapy session — automatically generated from your check-ins.">
          <Card>
            <CardContent className="pt-4 pb-5">
              <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wide">For your next session</p>
              {topTags.length > 0 ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-foreground mb-2">Most common emotions</p>
                    <div className="flex flex-wrap gap-2">
                      {topTags.map(({ tag, count }) => (
                        <Badge key={tag} variant="secondary" className="text-xs font-normal">
                          {tag} <span className="ml-1 text-muted-foreground">×{count}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {patterns?.recurringFeelings && patterns.recurringFeelings.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-foreground mb-1">Recurring themes</p>
                      <p className="text-sm text-muted-foreground">{patterns.recurringFeelings.join(', ')}</p>
                    </div>
                  )}
                  {patterns?.preferredCheckInTime && (
                    <div>
                      <p className="text-xs font-semibold text-foreground mb-1">Check-in pattern</p>
                      <p className="text-sm text-muted-foreground">
                        You typically check in during the <span className="font-medium text-foreground">{patterns.preferredCheckInTime}</span>.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Complete more check-ins to build your session prep summary.</p>
              )}
            </CardContent>
          </Card>
        </Section>


        {/* ── Section 7: What helps most ────────────────────────────────── */}
        <Section icon={<BarChart2 className="h-4 w-4" />} title="What Helps Most">
          <Card>
            <CardContent className="pt-4 pb-5">
              {completions.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground mb-3">
                    Based on your {completions.length} completed exercises
                  </p>
                  <div
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => navigate('/tools')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && navigate('/tools')}
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">Open Therapeutic Tools</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Continue your exercise practice</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </div>
                  {growthData?.sprintMoodDelta !== null && growthData?.sprintMoodDelta !== undefined && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5">
                      <div>
                        <p className="text-sm font-medium text-foreground">Stability Sprint impact</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Mood during sprint vs before</p>
                      </div>
                      <span className={`text-sm font-bold ${growthData.sprintMoodDelta >= 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {growthData.sprintMoodDelta >= 0 ? '+' : ''}{growthData.sprintMoodDelta}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-sm text-muted-foreground mb-3">
                    Start using therapeutic exercises to see what helps you most.
                  </p>
                  <Button variant="outline" size="sm" onClick={() => navigate('/tools')}>
                    Explore tools
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </Section>

      </main>

      <MobileBottomNav />
      <EmergencyRegulationButton />
    </div>
  );
}
