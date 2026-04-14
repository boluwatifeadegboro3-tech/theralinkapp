import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';
import { 
  WeeklyProgressSummary, 
  FocusAreas, 
  AIInsightsPanel,
  WeeklyProgressSkeleton, 
  FocusAreasSkeleton, 
  AIInsightsSkeleton 
} from '@/components/dashboard';
import type { UserContext } from '@/hooks/useUserContext';
import { useTranslation } from 'react-i18next';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string | null;
  feeling_tags?: string[] | null;
}

interface DashboardInsightsRowProps {
  showSkeletons: boolean;
  checkIns: CheckIn[];
  previousWeekCheckIns: CheckIn[];
  modulesCompletedThisWeek: number;
  modulesCompletedLastWeek: number;
  userContext: UserContext;
  isPremium: boolean;
}

export function DashboardInsightsRow({
  showSkeletons,
  checkIns,
  previousWeekCheckIns,
  modulesCompletedThisWeek,
  modulesCompletedLastWeek,
  userContext,
  isPremium,
}: DashboardInsightsRowProps) {
  const { t } = useTranslation('dashboard');

  if (showSkeletons) {
    return (
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <WeeklyProgressSkeleton />
        <FocusAreasSkeleton />
        <AIInsightsSkeleton />
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-4 mb-6" aria-label={t('aria.dashboardInsights', { ns: 'common' })}>
      <WeeklyProgressSummary 
        checkIns={checkIns}
        previousWeekCheckIns={previousWeekCheckIns}
        modulesCompletedThisWeek={modulesCompletedThisWeek}
        modulesCompletedLastWeek={modulesCompletedLastWeek}
      />
      <FocusAreas userContext={userContext} />
      <div className="space-y-4">
        {isPremium ? (
          <AIInsightsPanel maxInsights={3} />
        ) : (
          <Card className="relative overflow-hidden">
            <div className="blur-sm pointer-events-none opacity-60">
              <CardHeader>
                <CardTitle className="text-sm">{t('insights.aiInsights')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardContent>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-background/60">
              <div className="text-center p-4">
                <Lock className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">{t('insights.premiumFeature')}</p>
                <Link to="/profile">
                  <Button size="sm" variant="hero" className="mt-2">
                    {t('insights.upgrade')}
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
