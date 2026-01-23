import { useMemo } from 'react';
import { TrendingUp, Activity, Calendar, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface ClientEngagementScoreProps {
  checkInCount: number;
  targetCheckIns: number; // e.g., 7 for daily target in a week
  completedAssignments: number;
  totalAssignments: number;
  modulesCompleted: number;
  daysActive: number;
}

export const ClientEngagementScore = ({
  checkInCount,
  targetCheckIns,
  completedAssignments,
  totalAssignments,
  modulesCompleted,
  daysActive,
}: ClientEngagementScoreProps) => {
  const metrics = useMemo(() => {
    // Check-in consistency (30%)
    const checkInScore = Math.min(100, (checkInCount / targetCheckIns) * 100);
    
    // Assignment completion (30%)
    const assignmentScore = totalAssignments > 0 
      ? (completedAssignments / totalAssignments) * 100 
      : 100; // No assignments = full score
    
    // Module engagement (20%)
    const moduleScore = Math.min(100, modulesCompleted * 10); // 10 points per module
    
    // Activity consistency (20%)
    const activityScore = Math.min(100, (daysActive / 30) * 100);
    
    // Weighted total
    const total = (checkInScore * 0.3) + (assignmentScore * 0.3) + 
                  (moduleScore * 0.2) + (activityScore * 0.2);
    
    return {
      total: Math.round(total),
      checkIn: Math.round(checkInScore),
      assignment: Math.round(assignmentScore),
      module: Math.round(moduleScore),
      activity: Math.round(activityScore),
    };
  }, [checkInCount, targetCheckIns, completedAssignments, totalAssignments, modulesCompleted, daysActive]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-primary';
    if (score >= 40) return 'text-warning';
    return 'text-destructive';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-success';
    if (score >= 60) return 'bg-primary';
    if (score >= 40) return 'bg-warning';
    return 'bg-destructive';
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Engagement Score
          </span>
          <span className={`text-3xl font-bold ${getScoreColor(metrics.total)}`}>
            {metrics.total}%
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="relative pt-1">
          <Progress 
            value={metrics.total} 
            className="h-3"
          />
        </div>

        {/* Breakdown */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Check-ins
              </span>
              <span className={getScoreColor(metrics.checkIn)}>{metrics.checkIn}%</span>
            </div>
            <Progress value={metrics.checkIn} className="h-1.5" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Target className="h-3.5 w-3.5" />
                Assignments
              </span>
              <span className={getScoreColor(metrics.assignment)}>{metrics.assignment}%</span>
            </div>
            <Progress value={metrics.assignment} className="h-1.5" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5" />
                Modules
              </span>
              <span className={getScoreColor(metrics.module)}>{metrics.module}%</span>
            </div>
            <Progress value={metrics.module} className="h-1.5" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Activity className="h-3.5 w-3.5" />
                Activity
              </span>
              <span className={getScoreColor(metrics.activity)}>{metrics.activity}%</span>
            </div>
            <Progress value={metrics.activity} className="h-1.5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
