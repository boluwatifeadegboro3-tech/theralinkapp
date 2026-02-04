import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNow } from 'date-fns';
import { Brain, Heart, Smile, TrendingDown, TrendingUp, Minus, Clock, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FeatureInfo } from '@/components/ui/feature-info';
import {
  useClinicalAssessments,
  getAssessmentInfo,
  getSeverityLabel,
  getSeverityBgColor,
} from '@/hooks/useClinicalAssessments';

export function AssessmentCard() {
  const { t } = useTranslation('dashboard');
  const { stats, loading } = useClinicalAssessments();

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-5 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-2/3 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="h-20 bg-muted rounded" />
        </CardContent>
      </Card>
    );
  }

  const assessments = [
    {
      type: 'phq9' as const,
      label: 'Depression (PHQ-9)',
      icon: Heart,
      color: 'text-rose-500',
      bgColor: 'bg-rose-50 dark:bg-rose-950/30',
      isInverted: false,
      ...stats.phq9,
    },
    {
      type: 'gad7' as const,
      label: 'Anxiety (GAD-7)',
      icon: Brain,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-950/30',
      isInverted: false,
      ...stats.gad7,
    },
    {
      type: 'who5' as const,
      label: 'Well-Being (WHO-5)',
      icon: Smile,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/30',
      isInverted: true, // Higher is better for WHO-5
      ...stats.who5,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          Clinical Assessments
          <FeatureInfo info={t('featureInfo.assessments')} />
        </CardTitle>
        <CardDescription>
          Track your mental health with validated screening tools
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {assessments.map(assessment => {
          const info = getAssessmentInfo(assessment.type);
          // For WHO-5, trend interpretation is inverted (higher is better)
          const TrendIcon = assessment.trend
            ? assessment.isInverted
              ? assessment.trend.trend === 'improving' // For WHO-5: diff > 0 = improving
                ? TrendingUp
                : assessment.trend.trend === 'worsening'
                ? TrendingDown
                : Minus
              : assessment.trend.trend === 'improving' // For PHQ-9/GAD-7: diff < 0 = improving
                ? TrendingDown
                : assessment.trend.trend === 'worsening'
                ? TrendingUp
                : Minus
            : null;
          
          // For WHO-5, recalculate trend since hook uses standard logic
          const trendLabel = assessment.trend
            ? assessment.isInverted
              ? assessment.trend.diff > 0 ? 'improving' : assessment.trend.diff < 0 ? 'worsening' : 'stable'
              : assessment.trend.trend
            : null;

          return (
            <div
              key={assessment.type}
              className={`p-4 rounded-lg ${assessment.bgColor}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <assessment.icon className={`h-5 w-5 ${assessment.color}`} />
                  <div>
                    <h4 className="font-medium">{assessment.label}</h4>
                    {assessment.latest ? (
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={getSeverityBgColor(assessment.latest.severity, assessment.isInverted)}>
                          {getSeverityLabel(assessment.latest.severity, assessment.isInverted)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Score: {assessment.latest.total_score}/{info.maxScore}
                        </span>
                        {TrendIcon && (
                          <TrendIcon
                            className={`h-3 w-3 ${
                              trendLabel === 'improving'
                                ? 'text-green-600'
                                : trendLabel === 'worsening'
                                ? 'text-red-600'
                                : 'text-muted-foreground'
                            }`}
                          />
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Not yet taken
                      </p>
                    )}
                  </div>
                </div>

                <Link to={`/assessment/${assessment.type}`}>
                  <Button
                    variant={assessment.isDue ? 'default' : 'outline'}
                    size="sm"
                  >
                    {assessment.latest ? 'Retake' : 'Take Now'}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </div>

              {assessment.latest && (
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>
                    Last taken {formatDistanceToNow(new Date(assessment.latest.created_at), { addSuffix: true })}
                  </span>
                  {assessment.isDue && (
                    <Badge variant="outline" className="text-xs">
                      Due for reassessment
                    </Badge>
                  )}
                </div>
              )}

              {assessment.latest && (
                <div className="mt-3">
                  <Progress
                    value={(assessment.latest.total_score / info.maxScore) * 100}
                    className="h-2"
                  />
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-2">
          <Link to="/assessment/history">
            <Button variant="ghost" className="w-full">
              View Assessment History
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
