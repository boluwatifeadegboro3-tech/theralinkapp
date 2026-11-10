import { useMemo } from 'react';
import { TrendingUp, Activity, Calendar, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation('therapist');

  const metrics = useMemo(() => {
    const checkInScore = Math.min(100, (checkInCount / targetCheckIns) * 100);
    const assignmentScore = totalAssignments > 0
      ? (completedAssignments / totalAssignments) * 100
      : 100;
    const moduleScore = Math.min(100, modulesCompleted * 10);
    const activityScore = Math.min(100, (daysActive / 30) * 100);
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

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            {t('engagement.scoreTitle', 'Engagement Score')}
          </span>
          <span className={`text-3xl font-bold ${getScoreColor(metrics.total)}`}>
            {metrics.total}%
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative pt-1">
          <Progress
            value={metrics.total}
            className="h-3"
            aria-label={t('engagement.scoreTitle', 'Engagement Score')}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                {t('engagement.checkIns', 'Check-ins')}
              </span>
              <span className={getScoreColor(metrics.checkIn)}>{metrics.checkIn}%</span>
            </div>
            <Progress value={metrics.checkIn} className="h-1.5" aria-label={t('engagement.checkIns', 'Check-ins')} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Target className="h-3.5 w-3.5" />
                {t('engagement.assignments', 'Assignments')}
              </span>
              <span className={getScoreColor(metrics.assignment)}>{metrics.assignment}%</span>
            </div>
            <Progress value={metrics.assignment} className="h-1.5" aria-label={t('engagement.assignments', 'Assignments')} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <TrendingUp className="h-3.5 w-3.5" />
                {t('engagement.modules', 'Modules')}
              </span>
              <span className={getScoreColor(metrics.module)}>{metrics.module}%</span>
            </div>
            <Progress value={metrics.module} className="h-1.5" aria-label={t('engagement.modules', 'Modules')} />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Activity className="h-3.5 w-3.5" />
                {t('engagement.activity', 'Activity')}
              </span>
              <span className={getScoreColor(metrics.activity)}>{metrics.activity}%</span>
            </div>
            <Progress value={metrics.activity} className="h-1.5" aria-label={t('engagement.activity', 'Activity')} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
