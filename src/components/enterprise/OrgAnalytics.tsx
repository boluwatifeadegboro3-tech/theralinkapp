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
  if (!analytics || memberCount < 5) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">More Data Needed</h3>
          <p className="text-muted-foreground">
            Analytics require at least 5 active members with check-in data.
            {memberCount > 0 && (
              <span className="block mt-2">
                Currently: {memberCount} member{memberCount !== 1 ? 's' : ''}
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
            Engagement Metrics
          </CardTitle>
          <CardDescription>
            How actively your team is using the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Weekly Active Rate</span>
              <span className="text-sm text-muted-foreground">
                {Math.round(analytics.engagementRate)}%
              </span>
            </div>
            <Progress value={analytics.engagementRate} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Percentage of members who checked in this week
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Assessment Completion</span>
              <span className="text-sm text-muted-foreground">
                {Math.round(analytics.assessmentCompletionRate)}%
              </span>
            </div>
            <Progress value={analytics.assessmentCompletionRate} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Members who have completed at least one clinical assessment
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Wellness Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Wellness Trends
          </CardTitle>
          <CardDescription>
            Aggregated, anonymous wellness indicators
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
                  <p className="text-sm text-muted-foreground">Average Mood Score</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Scale of 1-10, where 10 is excellent
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.averageStressScore.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">Average Stress Level</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Scale of 1-10, where 1 is minimal stress
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Well-being Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Well-being Distribution</CardTitle>
          <CardDescription>
            Based on WHO-5 Well-Being Index scores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-success">Good Well-being (50%+)</span>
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
                <span className="text-sm font-medium text-warning">Moderate (29-50%)</span>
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
                <span className="text-sm font-medium text-destructive">Low Well-being (&lt;29%)</span>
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
            WHO recommends intervention when well-being scores fall below 50%.
          </p>
        </CardContent>
      </Card>

      {/* Activity Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Weekly Activity Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">{analytics.checkInsThisWeek}</p>
              <p className="text-sm text-muted-foreground">Check-ins This Week</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-3xl font-bold text-primary">{analytics.modulesCompletedThisWeek}</p>
              <p className="text-sm text-muted-foreground">Modules Completed</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
