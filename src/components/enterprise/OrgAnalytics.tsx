import { useTranslation } from 'react-i18next';
import { BarChart3, TrendingUp, Users, Target, Heart, Brain } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface OrgAnalytics {
  totalMembers: number;
  averageMoodScore: number;
  averageStressScore: number;
  wellBeingDistribution: {
    good: number;
    moderate: number;
    low: number;
  };
  engagementRate: number;
  assessmentCompletionRate: number;
  moodTrend: 'up' | 'down' | 'stable';
  checkInsThisWeek: number;
  modulesCompletedThisWeek: number;
}

interface OrgAnalyticsProps {
  analytics: OrgAnalytics | null;
  memberCount: number;
}

export function OrgAnalytics({ analytics, memberCount }: OrgAnalyticsProps) {
  const { t } = useTranslation('enterprise');

  if (!analytics || memberCount < 5) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">{t('orgAnalytics.moreDataNeeded')}</h3>
          <p className="text-muted-foreground">
            {t('orgAnalytics.moreDataNeededBody')}
            {memberCount > 0 && (
              <span className="block mt-2">
                {t('orgAnalytics.currentlyMembers', { count: memberCount })}
              </span>
            )}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Engagement Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            {t('orgAnalytics.engagementMetrics')}
          </CardTitle>
          <CardDescription>
            {t('orgAnalytics.engagementMetricsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t('orgAnalytics.weeklyActiveRate')}</span>
              <span className="text-sm text-muted-foreground">
                {Math.round(analytics.engagementRate)}%
              </span>
            </div>
            <Progress value={analytics.engagementRate} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {t('orgAnalytics.weeklyActiveRateDesc')}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t('orgAnalytics.assessmentCompletion')}</span>
              <span className="text-sm text-muted-foreground">
                {Math.round(analytics.assessmentCompletionRate)}%
              </span>
            </div>
            <Progress value={analytics.assessmentCompletionRate} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {t('orgAnalytics.assessmentCompletionDesc')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Wellness Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            {t('orgAnalytics.wellnessTrends')}
          </CardTitle>
          <CardDescription>
            {t('orgAnalytics.wellnessTrendsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/30 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-rose-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.averageMoodScore.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">{t('orgAnalytics.averageMoodScore')}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {t('orgAnalytics.averageMoodScoreDesc')}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.averageStressScore.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">{t('orgAnalytics.averageStressLevel')}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {t('orgAnalytics.averageStressLevelDesc')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wellbeing Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>{t('orgAnalytics.wellbeingDistribution')}</CardTitle>
          <CardDescription>
            {t('orgAnalytics.wellbeingDistributionDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-success">{t('orgAnalytics.goodWellbeing')}</span>
                <span className="text-sm">{Math.round(analytics.wellBeingDistribution.good)}%</span>
              </div>
              <div className="h-8 bg-muted rounded-lg overflow-hidden">
                <div
                  className="h-full bg-success transition-all"
                  style={{ width: `${analytics.wellBeingDistribution.good}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-warning">{t('orgAnalytics.moderateWellbeing')}</span>
                <span className="text-sm">{Math.round(analytics.wellBeingDistribution.moderate)}%</span>
              </div>
              <div className="h-8 bg-muted rounded-lg overflow-hidden">
                <div
                  className="h-full bg-warning transition-all"
                  style={{ width: `${analytics.wellBeingDistribution.moderate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-destructive">{t('orgAnalytics.lowWellbeing')}</span>
                <span className="text-sm">{Math.round(analytics.wellBeingDistribution.low)}%</span>
              </div>
              <div className="h-8 bg-muted rounded-lg overflow-hidden">
                <div
                  className="h-full bg-destructive transition-all"
                  style={{ width: `${analytics.wellBeingDistribution.low}%` }}
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground mt-4">
            {t('orgAnalytics.whoRecommendation')}
          </p>
        </CardContent>
      </Card>

      {/* Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {t('orgAnalytics.weeklyActivitySummary')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">{analytics.checkInsThisWeek}</p>
              <p className="text-sm text-muted-foreground">{t('orgAnalytics.checkInsThisWeek')}</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">{analytics.modulesCompletedThisWeek}</p>
              <p className="text-sm text-muted-foreground">{t('orgAnalytics.modulesCompleted')}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
