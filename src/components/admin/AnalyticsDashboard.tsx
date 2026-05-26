import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RefreshCw, BarChart3 } from 'lucide-react';
import { useAdminAnalytics } from '@/hooks/useAdminAnalytics';
import {
  UserGrowthChart,
  EngagementMetrics,
  TrackPopularityChart,
  RiskFlagTrends,
  CircleAnalytics,
} from './charts';

export function AnalyticsDashboard() {
  const [dateRange, setDateRange] = useState(30);
  const { data, loading, error, refetch } = useAdminAnalytics(dateRange);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button variant="outline" onClick={refetch}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">How TheraLink is doing</h2>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={dateRange.toString()}
            onValueChange={(value) => setDateRange(parseInt(value))}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="14">Last 14 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={refetch} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Charts grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <UserGrowthChart
          data={data.dailyRegistrations}
          totalUsers={data.totalUsers}
          newUsersThisWeek={data.newUsersThisWeek}
          growthPercent={data.userGrowthPercent}
        />
        
        <EngagementMetrics
          dailyCheckIns={data.dailyCheckIns}
          dailyActiveUsers={data.dailyActiveUsers}
          weeklyActiveUsers={data.weeklyActiveUsers}
          avgCheckInsPerUser={data.avgCheckInsPerUser}
          checkInGrowthPercent={data.checkInGrowthPercent}
        />

        <TrackPopularityChart
          trackStats={data.trackStats}
          totalModulesCompleted={data.totalModulesCompleted}
          avgModulesPerUser={data.avgModulesPerUser}
        />

        <CircleAnalytics
          circleStats={data.circleStats}
          totalCircleMembers={data.totalCircleMembers}
          activeCircleMembers={data.activeCircleMembers}
        />
      </div>

      {/* Risk monitoring - full width */}
      <RiskFlagTrends
        dailyRiskFlags={data.dailyRiskFlags}
        unresolvedFlags={data.unresolvedFlags}
        flagsThisWeek={data.flagsThisWeek}
        resolvedThisWeek={data.resolvedThisWeek}
      />
    </div>
  );
}
