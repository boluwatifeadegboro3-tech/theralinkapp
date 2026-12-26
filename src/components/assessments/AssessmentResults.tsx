import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  ClinicalAssessment,
  getAssessmentInfo,
  getSeverityLabel,
  getSeverityBgColor,
  getWHO5Percentage,
  getDASS21Subscores,
  getDASS21SubscoreSeverity,
  getSeverityExplanation,
  reportsSelfHarm,
} from '@/hooks/useClinicalAssessments';

import { checkupAdvice } from '@/lib/checkups';
import { SelfHarmHelp } from './SelfHarmHelp';

interface AssessmentResultsProps {
  assessment: ClinicalAssessment;
  previousAssessment?: ClinicalAssessment;
  onRetake?: () => void;
  showDetails?: boolean;
}

function SeverityChip({ label, severity }: { label: string; severity: string }) {
  const colorMap: Record<string, string> = {
    minimal: 'bg-green-100 text-green-800',
    mild: 'bg-yellow-100 text-yellow-800',
    moderate: 'bg-orange-100 text-orange-800',
    moderately_severe: 'bg-orange-200 text-orange-900',
    severe: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${colorMap[severity] ?? 'bg-muted text-foreground'}`}>
      {label}
    </span>
  );
}

export function AssessmentResults({
  assessment,
  previousAssessment,
  onRetake,
  showDetails = true,
}: AssessmentResultsProps) {
  const say = useSay();
  const { t } = useTranslation('assessments');
  const info = getAssessmentInfo(t, assessment.assessment_type);
  const selfHarm = reportsSelfHarm(assessment.assessment_type, assessment.responses);
  const isWho5 = assessment.assessment_type === 'who5';
  const isDASS21 = assessment.assessment_type === 'dass21';
  const scorePercentage = (assessment.total_score / info.maxScore) * 100;

  const trend = previousAssessment
    ? assessment.total_score - previousAssessment.total_score
    : null;

  const TrendIcon = trend === null
    ? null
    : isWho5
      ? trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus
      : trend < 0 ? TrendingDown : trend > 0 ? TrendingUp : Minus;

  const trendColor = trend === null
    ? ''
    : isWho5
      ? trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-muted-foreground'
      : trend < 0 ? 'text-green-600' : trend > 0 ? 'text-red-600' : 'text-muted-foreground';

  const trendText = trend === null
    ? ''
    : isWho5
      ? trend > 0 ? t('results.trendImproving') : trend < 0 ? t('results.trendNeedsAttention') : t('results.trendStable')
      : trend < 0 ? t('results.trendImproving') : trend > 0 ? t('results.trendNeedsAttention') : t('results.trendStable');

  // DASS-21 subscores
  const dass21Subscores = isDASS21 ? getDASS21Subscores(assessment.responses) : null;

  return (
    <Card className="rounded-3xl border-card-border/70 shadow-none">
      <CardHeader className="items-center pt-8 text-center">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {t('results.title')}
        </p>
        <CardTitle className="mt-3 font-display text-[44px] font-normal leading-none text-forest">
          {getSeverityLabel(t, assessment.severity, isWho5)}
        </CardTitle>
        <CardDescription className="mt-3">
          {format(new Date(assessment.created_at), 'd MMMM yyyy')}
        </CardDescription>
        {onRetake && (
          <Button variant="outline" size="sm" className="mt-4 rounded-full" onClick={onRetake}>
            {t('retake')}
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Comes before the score: a low total must never hide this answer. */}
        {selfHarm && <SelfHarmHelp />}
        {/* Score display */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t('results.yourScore')}</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{assessment.total_score}</span>
              <span className="text-muted-foreground">/ {info.maxScore}</span>
              {isWho5 && (
                <span className="text-sm text-muted-foreground">
                  ({getWHO5Percentage(assessment.total_score)}%)
                </span>
              )}
              {TrendIcon && (
                <div className={`flex items-center gap-1 ${trendColor}`}>
                  <TrendIcon className="h-4 w-4" />
                  <span className="text-sm">{trendText}</span>
                </div>
              )}
            </div>
          </div>
          <Progress aria-label={t('results.yourScore')} value={scorePercentage} className="h-3 bg-muted [&>div]:bg-forest" />
          <div className="flex justify-between text-xs text-muted-foreground">
            {isWho5 ? (
              <><span>{t('trend.zoneLow')}</span><span>{t('trend.zoneModerate')}</span><span>{t('trend.zoneGood')}</span></>
            ) : (
              <><span>{t('trend.zoneMinimal')}</span><span>{t('trend.zoneMild')}</span><span>{t('trend.zoneModerate')}</span><span>{t('trend.zoneSevere')}</span></>
            )}
          </div>
          <p className="text-sm text-foreground leading-relaxed">
            {getSeverityExplanation(t, assessment.assessment_type, assessment.severity, say)}
          </p>
        </div>

        {/* DASS-21 subscores */}
        {isDASS21 && dass21Subscores && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-primary">{t('results.subscaleScores')}</h4>
            <p className="text-xs text-muted-foreground">{t('results.dass21Norm')}</p>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { key: 'depression', label: t('results.subscaleDepression'), score: dass21Subscores.depression },
                  { key: 'anxiety', label: t('results.subscaleAnxiety'), score: dass21Subscores.anxiety },
                  { key: 'stress', label: t('results.subscaleStress'), score: dass21Subscores.stress },
                ] as const
              ).map(({ key, label, score }) => {
                const sev = getDASS21SubscoreSeverity(key, score);
                return (
                  <div key={key} className="bg-muted/40 rounded-xl p-3 text-center">
                    <p className="text-xs text-muted-foreground font-medium">{label}</p>
                    <p className="text-xl font-bold mt-1">{score}</p>
                    <SeverityChip label={getSeverityLabel(t, sev)} severity={sev} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-foreground">{t('results.recommendations')}</h4>
          <div className="space-y-2">
            {checkupAdvice(t, assessment).map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <rec.icon className={`h-4 w-4 mt-0.5 shrink-0 ${rec.color}`} />
                <span>{rec.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed responses */}
        {showDetails && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-foreground">{t('results.yourResponses')}</h4>
            <div className="space-y-2">
              {info.questions.map((q, i) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-4 py-2 border-b last:border-0"
                >
                  <span className="text-sm text-muted-foreground flex-1">{q.text}</span>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {info.responseOptions[assessment.responses[i]]?.label || t('results.notAvailable')}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-xl">
          <strong>{t('results.disclaimerLabel')}</strong> {t('results.disclaimerText')}
        </div>
      </CardContent>
    </Card>
  );
}
