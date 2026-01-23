import { TrendingUp, TrendingDown, Minus, Users, Heart, Brain, Activity } from 'lucide-react';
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

interface OrgDashboardProps {
  organization: {
    id: string;
    name: string;
    type: string;
  };
  analytics: OrgAnalytics | null;
  memberCount: number;
  license: {
    seat_count: number;
    used_seats: number;
  } | null;
}

export function OrgDashboard({ organization, analytics, memberCount, license }: OrgDashboardProps) {
  const TrendIcon = analytics?.moodTrend === 'up' 
    ? TrendingUp 
    : analytics?.moodTrend === 'down' 
    ? TrendingDown 
    : Minus;

  const trendColor = analytics?.moodTrend === 'up'
    ? 'text-success'
    : analytics?.moodTrend === 'down'
    ? 'text-destructive'
    : 'text-muted-foreground';

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{memberCount}</p>
                <p className="text-sm text-muted-foreground">Active Members</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/30 flex items-center justify-center">
                <Heart className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">
                    {analytics?.averageMoodScore?.toFixed(1) || '-'}
                  </p>
                  <TrendIcon className={`w-4 h-4 ${trendColor}`} />
                </div>
                <p className="text-sm text-muted-foreground">Avg Mood (1-10)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center">
                <Brain className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {analytics?.averageStressScore?.toFixed(1) || '-'}
                </p>
                <p className="text-sm text-muted-foreground">Avg Stress (1-10)</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {analytics?.engagementRate ? `${Math.round(analytics.engagementRate)}%` : '-'}
                </p>
                <p className="text-sm text-muted-foreground">Engagement Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Well-being Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Team Well-being Distribution</CardTitle>
          <CardDescription>
            Anonymized aggregate view of well-being across your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analytics?.wellBeingDistribution ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 text-sm font-medium text-success">Good</div>
                <div className="flex-1">
                  <Progress value={analytics.wellBeingDistribution.good} className="h-3" />
                </div>
                <div className="w-12 text-sm text-right">
                  {Math.round(analytics.wellBeingDistribution.good)}%
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-20 text-sm font-medium text-warning">Moderate</div>
                <div className="flex-1">
                  <Progress value={analytics.wellBeingDistribution.moderate} className="h-3" />
                </div>
                <div className="w-12 text-sm text-right">
                  {Math.round(analytics.wellBeingDistribution.moderate)}%
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-20 text-sm font-medium text-destructive">Low</div>
                <div className="flex-1">
                  <Progress value={analytics.wellBeingDistribution.low} className="h-3" />
                </div>
                <div className="w-12 text-sm text-right">
                  {Math.round(analytics.wellBeingDistribution.low)}%
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              Not enough data yet. Encourage team members to complete check-ins.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Weekly Activity */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>This Week's Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Check-ins completed</span>
                <span className="font-semibold">{analytics?.checkInsThisWeek || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Modules completed</span>
                <span className="font-semibold">{analytics?.modulesCompletedThisWeek || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Assessment completion</span>
                <span className="font-semibold">
                  {analytics?.assessmentCompletionRate 
                    ? `${Math.round(analytics.assessmentCompletionRate)}%` 
                    : '-'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Privacy Notice</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              All data shown here is aggregated and anonymized. Individual member data 
              is never visible to organization admins. Members control their own privacy 
              settings and can opt out of aggregate analytics at any time.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
