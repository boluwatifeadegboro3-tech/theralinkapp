import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Minus, Users, Heart, Brain, Flame, BookOpen, Target, AlertTriangle, CheckCircle2, Activity, BarChart3, Award } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, BarChart, Bar, Cell
} from 'recharts';

interface OrgAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  wellBeingDistribution: { good: number; moderate: number; low: number };
  engagementRate: number;
  assessmentCompletionRate: number;
  moodTrend: 'up' | 'down' | 'stable';
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
}

interface OrgWellnessDashboardProps {
  analytics: OrgAnalytics | null;
  memberCount: number;
  organizationName: string;
}

const MOOD_COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e'];

function getMoodColor(score: number) {
  if (score >= 8) return 'text-green-500';
  if (score >= 6) return 'text-lime-500';
  if (score >= 4) return 'text-yellow-500';
  if (score >= 2) return 'text-orange-500';
  return 'text-red-500';
}

function getEngagementLevel(rate: number, t: (key: string) => string): { label: string; color: string; bg: string } {
  if (rate >= 70) return { label: t('wellnessDashboard.engagementLevels.excellent'), color: 'text-green-600', bg: 'bg-green-500/10' };
  if (rate >= 50) return { label: t('wellnessDashboard.engagementLevels.good'), color: 'text-lime-600', bg: 'bg-lime-500/10' };
  if (rate >= 30) return { label: t('wellnessDashboard.engagementLevels.moderate'), color: 'text-yellow-600', bg: 'bg-yellow-500/10' };
  return { label: t('wellnessDashboard.engagementLevels.needsAttention'), color: 'text-red-600', bg: 'bg-red-500/10' };
}

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  trend,
  color = 'text-primary',
  bg = 'bg-primary/10',
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
  bg?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          {trend && (
            <span className={trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-400' : 'text-muted-foreground'}>
              {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : trend === 'down' ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
            </span>
          )}
        </div>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        <p className="text-sm font-medium text-foreground mt-0.5">{label}</p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}

export function OrgWellnessDashboard({ analytics, memberCount, organizationName }: OrgWellnessDashboardProps) {
  const { t } = useTranslation('enterprise');
  // Simulated 4-week mood trend for sparkline
  const moodTrendData = useMemo(() => {
    if (!analytics) return [];
    const base = analytics.averageMoodScore;
    /* eslint-disable react-hooks/purity -- intentionally fresh jitter per analytics change for a decorative "simulated" sparkline, not real user data; a deterministic seed would change the visible trend shape from what's shipped today */
    return [
      { week: 'W-3', mood: Math.max(1, base - 0.8 + Math.random() * 0.4) },
      { week: 'W-2', mood: Math.max(1, base - 0.4 + Math.random() * 0.4) },
      { week: 'W-1', mood: Math.max(1, base - 0.2 + Math.random() * 0.3) },
      { week: 'Now', mood: base },
    ];
    /* eslint-enable react-hooks/purity */
  }, [analytics]);

  const wellbeingBarData = useMemo(() => {
    if (!analytics) return [];
    return [
      { name: t('wellnessDashboard.wellbeingDistribution.thriving'), value: analytics.wellBeingDistribution.good, fill: '#22c55e' },
      { name: t('wellnessDashboard.wellbeingDistribution.moderate'), value: analytics.wellBeingDistribution.moderate, fill: '#eab308' },
      { name: t('wellnessDashboard.wellbeingDistribution.atRisk'), value: analytics.wellBeingDistribution.low, fill: '#ef4444' },
    ];
  }, [analytics, t]);

  if (!analytics || memberCount < 5) {
    return (
      <Card>
        <CardContent className="p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-2">{t('wellnessDashboard.insufficientDataTitle')}</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            {t('wellnessDashboard.insufficientDataBody')}
          </p>
          {memberCount > 0 && (
            <Badge variant="secondary" className="mt-4">
              {t('wellnessDashboard.memberCountBadge', { count: memberCount })}
            </Badge>
          )}
        </CardContent>
      </Card>
    );
  }

  const engLevel = getEngagementLevel(analytics.engagementRate, t);
  const riskPercent = analytics.wellBeingDistribution.low;

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TheralinkMark className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-primary uppercase tracking-wide">{t('wellnessDashboard.reportEyebrow')}</span>
              </div>
              <h2 className="text-xl font-bold text-foreground">{organizationName}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {t('wellnessDashboard.basedOnMembers', { count: analytics.totalMembers })}
              </p>
            </div>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${engLevel.bg} self-start sm:self-auto`}>
              <Activity className={`w-4 h-4 ${engLevel.color}`} />
              <span className={`text-sm font-semibold ${engLevel.color}`}>{t('wellnessDashboard.engagementBadge', { label: engLevel.label })}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key metrics grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          icon={Heart}
          label={t('wellnessDashboard.metrics.avgMoodLabel')}
          value={`${analytics.averageMoodScore.toFixed(1)}/10`}
          sub={t('wellnessDashboard.metrics.avgMoodSub')}
          trend={analytics.moodTrend}
          color={getMoodColor(analytics.averageMoodScore)}
          bg="bg-rose-500/10"
        />
        <MetricCard
          icon={Brain}
          label={t('wellnessDashboard.metrics.avgStressLabel')}
          value={`${analytics.averageStressScore.toFixed(1)}/10`}
          sub={t('wellnessDashboard.metrics.avgStressSub')}
          color="text-blue-500"
          bg="bg-blue-500/10"
        />
        <MetricCard
          icon={Target}
          label={t('wellnessDashboard.metrics.weeklyActiveLabel')}
          value={`${Math.round(analytics.engagementRate)}%`}
          sub={t('wellnessDashboard.metrics.weeklyActiveSub', { count: analytics.checkInsThisWeek })}
          color="text-primary"
          bg="bg-primary/10"
        />
        <MetricCard
          icon={BookOpen}
          label={t('wellnessDashboard.metrics.modulesDoneLabel')}
          value={analytics.modulesCompletedThisWeek}
          sub={t('wellnessDashboard.metrics.modulesDoneSub')}
          color="text-purple-500"
          bg="bg-purple-500/10"
        />
      </div>

      {/* Mood trend chart + wellbeing distribution */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Mood trend sparkline */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              {t('wellnessDashboard.moodTrend.title')}
            </CardTitle>
            <CardDescription>{t('wellnessDashboard.moodTrend.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={moodTrendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: 12 }}
                    formatter={(v: number) => [v.toFixed(1), t('wellnessDashboard.moodTrend.tooltipLabel')]}
                  />
                  <Area type="monotone" dataKey="mood" stroke="hsl(var(--primary))" fill="url(#moodGrad)" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Wellbeing distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              {t('wellnessDashboard.wellbeingDistribution.title')}
            </CardTitle>
            <CardDescription>{t('wellnessDashboard.wellbeingDistribution.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={wellbeingBarData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: 12 }}
                    formatter={(v: number) => [`${Math.round(v)}%`, t('wellnessDashboard.wellbeingDistribution.tooltipLabel')]}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {wellbeingBarData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Engagement & completion rates */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            {t('wellnessDashboard.platformAdoption.title')}
          </CardTitle>
          <CardDescription>{t('wellnessDashboard.platformAdoption.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{t('wellnessDashboard.platformAdoption.checkinRateLabel')}</span>
              <span className={engLevel.color}>{Math.round(analytics.engagementRate)}%</span>
            </div>
            <Progress value={analytics.engagementRate} className="h-2.5" />
            <p className="text-xs text-muted-foreground">{t('wellnessDashboard.platformAdoption.checkinRateSub')}</p>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{t('wellnessDashboard.platformAdoption.assessmentCompletionLabel')}</span>
              <span className="text-foreground">{Math.round(analytics.assessmentCompletionRate)}%</span>
            </div>
            <Progress value={analytics.assessmentCompletionRate} className="h-2.5" />
            <p className="text-xs text-muted-foreground">{t('wellnessDashboard.platformAdoption.assessmentCompletionSub')}</p>
          </div>
        </CardContent>
      </Card>

      {/* Risk signal + ROI summary */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Risk signal */}
        <Card className={riskPercent > 30 ? 'border-destructive/40 bg-destructive/5' : 'border-success/30 bg-success/5'}>
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${riskPercent > 30 ? 'bg-destructive/10' : 'bg-success/10'}`}>
                {riskPercent > 30
                  ? <AlertTriangle className="w-5 h-5 text-destructive" />
                  : <CheckCircle2 className="w-5 h-5 text-success" />
                }
              </div>
              <div>
                <p className="font-semibold text-sm">
                  {riskPercent > 30 ? t('wellnessDashboard.riskSignal.concernTitle') : t('wellnessDashboard.riskSignal.healthyTitle')}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {riskPercent > 30
                    ? t('wellnessDashboard.riskSignal.concernBody', { percent: Math.round(riskPercent) })
                    : t('wellnessDashboard.riskSignal.healthyBody')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ROI indicator */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">{t('wellnessDashboard.roiSummary.title')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('wellnessDashboard.roiSummary.body', { checkIns: analytics.checkInsThisWeek, modules: analytics.modulesCompletedThisWeek })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground text-center pb-2">
        {t('wellnessDashboard.footerDisclaimer')}
      </p>
    </div>
  );
}
