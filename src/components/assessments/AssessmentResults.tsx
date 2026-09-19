import { format } from '@/lib/dateFormat';
import { TrendingDown, TrendingUp, Minus, AlertCircle, CheckCircle, Info } from 'lucide-react';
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
} from '@/hooks/useClinicalAssessments';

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
  const { t } = useTranslation('assessments');
  const info = getAssessmentInfo(assessment.assessment_type);
  const isWho5 = assessment.assessment_type === 'who5';
  const isDASS21 = assessment.assessment_type === 'dass21';
  const isCORE10 = assessment.assessment_type === 'core10';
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
      ? trend > 0 ? 'Improving' : trend < 0 ? 'Needs attention' : 'Stable'
      : trend < 0 ? 'Improving' : trend > 0 ? 'Needs attention' : 'Stable';

  // DASS-21 subscores
  const dass21Subscores = isDASS21 ? getDASS21Subscores(assessment.responses) : null;

  const getRecommendations = () => {
    const recommendations = [];
    if (isWho5) {
      if (assessment.severity === 'minimal') {
        recommendations.push({ icon: CheckCircle, text: 'Your wellbeing is good! Keep up your positive habits and self care practices.', color: 'text-green-600' });
      } else if (assessment.severity === 'mild') {
        recommendations.push({ icon: Info, text: 'Consider adding more activities that bring you joy and fulfilment.', color: 'text-yellow-600' });
        recommendations.push({ icon: Info, text: 'Focus on sleep quality and maintaining social connections.', color: 'text-yellow-600' });
      } else {
        recommendations.push({ icon: AlertCircle, text: 'Low wellbeing detected. Consider taking the PHQ-9 depression screening.', color: 'text-orange-600' });
        recommendations.push({ icon: Info, text: 'Speaking with a mental health professional may be beneficial.', color: 'text-orange-600' });
      }
      return recommendations;
    }
    if (isDASS21) {
      const s = dass21Subscores!;
      const depSev = getDASS21SubscoreSeverity('depression', s.depression);
      const anxSev = getDASS21SubscoreSeverity('anxiety', s.anxiety);
      const strSev = getDASS21SubscoreSeverity('stress', s.stress);
      if (['moderate', 'moderately_severe', 'severe'].includes(depSev)) {
        recommendations.push({ icon: AlertCircle, text: `Depression subscale is ${depSev.replace('_', ' ')}. Consider discussing this with your therapist or a professional.`, color: 'text-orange-600' });
      }
      if (['moderate', 'moderately_severe', 'severe'].includes(anxSev)) {
        recommendations.push({ icon: AlertCircle, text: `Anxiety subscale is ${anxSev.replace('_', ' ')}. Breathing and grounding tools may help manage symptoms.`, color: 'text-orange-600' });
      }
      if (['moderate', 'moderately_severe', 'severe'].includes(strSev)) {
        recommendations.push({ icon: Info, text: `Stress subscale is ${strSev.replace('_', ' ')}. Try the energy audit and boundary builder tools.`, color: 'text-yellow-600' });
      }
      if (recommendations.length === 0) {
        recommendations.push({ icon: CheckCircle, text: 'All three subscales are in the normal range. Keep monitoring over time.', color: 'text-green-600' });
      }
      return recommendations;
    }
    if (isCORE10) {
      const mean = assessment.total_score / 10;
      if (mean <= 1.0) {
        recommendations.push({ icon: CheckCircle, text: 'Your distress is within the healthy range. Continue with self care and your current support.', color: 'text-green-600' });
      } else if (mean <= 1.9) {
        recommendations.push({ icon: Info, text: 'Moderate distress detected. Therapeutic tools and regular check ins can help.', color: 'text-yellow-600' });
      } else {
        recommendations.push({ icon: AlertCircle, text: 'Your score suggests significant distress. We strongly recommend speaking with a therapist.', color: 'text-red-600' });
        recommendations.push({ icon: AlertCircle, text: 'If you have thoughts of self-harm, please reach out to a crisis line immediately.', color: 'text-red-600' });
      }
      return recommendations;
    }
    // PHQ-9 / GAD-7
    if (assessment.severity === 'minimal') {
      recommendations.push({ icon: CheckCircle, text: 'Your symptoms are minimal. Continue with your current self care practices.', color: 'text-green-600' });
    } else if (assessment.severity === 'mild') {
      recommendations.push({ icon: Info, text: 'Consider practising daily mindfulness or relaxation techniques.', color: 'text-yellow-600' });
      recommendations.push({ icon: Info, text: 'Regular exercise and sleep hygiene may help manage symptoms.', color: 'text-yellow-600' });
    } else if (assessment.severity === 'moderate') {
      recommendations.push({ icon: AlertCircle, text: 'Consider speaking with a mental health professional.', color: 'text-orange-600' });
      recommendations.push({ icon: Info, text: 'Continue with the therapeutic tracks and peer support circles.', color: 'text-orange-600' });
    } else {
      recommendations.push({ icon: AlertCircle, text: 'We strongly recommend consulting a mental health professional.', color: 'text-red-600' });
      recommendations.push({ icon: AlertCircle, text: 'If you have thoughts of self-harm, please reach out to a crisis line immediately.', color: 'text-red-600' });
    }
    return recommendations;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              {t('results.resultsTitle', { name: info.name })}
              <Badge className={getSeverityBgColor(assessment.severity, isWho5)}>
                {getSeverityLabel(assessment.severity, isWho5)}
              </Badge>
            </CardTitle>
            <CardDescription>
              {t('results.completed', { date: format(new Date(assessment.created_at), 'MMMM d, yyyy') })}
            </CardDescription>
          </div>
          {onRetake && (
            <Button variant="outline" size="sm" onClick={onRetake}>
              {t('results.retake')}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Score display */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Your Score</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{assessment.total_score}</span>
              <span className="text-muted-foreground">/ {info.maxScore}</span>
              {isWho5 && (
                <span className="text-sm text-muted-foreground">
                  ({getWHO5Percentage(assessment.total_score)}%)
                </span>
              )}
              {isCORE10 && (
                <span className="text-sm text-muted-foreground">
                  (mean {(assessment.total_score / 10).toFixed(1)})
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
          <Progress value={scorePercentage} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            {isWho5 ? (
              <><span>Low</span><span>Moderate</span><span>Good</span></>
            ) : isCORE10 ? (
              <><span>Healthy</span><span>Mild</span><span>Moderate</span><span>Severe</span></>
            ) : (
              <><span>Minimal</span><span>Mild</span><span>Moderate</span><span>Severe</span></>
            )}
          </div>
        </div>

        {/* DASS-21 subscores */}
        {isDASS21 && dass21Subscores && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-primary">Subscale Scores</h4>
            <p className="text-xs text-muted-foreground">Scores are doubled to match the DASS-42 norm (×2 multiplier applied)</p>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { key: 'depression', label: 'Depression', score: dass21Subscores.depression },
                  { key: 'anxiety', label: 'Anxiety', score: dass21Subscores.anxiety },
                  { key: 'stress', label: 'Stress', score: dass21Subscores.stress },
                ] as const
              ).map(({ key, label, score }) => {
                const sev = getDASS21SubscoreSeverity(key, score);
                return (
                  <div key={key} className="bg-muted/40 rounded-xl p-3 text-center">
                    <p className="text-xs text-muted-foreground font-medium">{label}</p>
                    <p className="text-xl font-bold mt-1">{score}</p>
                    <SeverityChip label={sev.replace('_', ' ')} severity={sev} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recommendations */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-foreground">Recommendations</h4>
          <div className="space-y-2">
            {getRecommendations().map((rec, i) => (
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
            <h4 className="text-sm font-bold text-foreground">Your Responses</h4>
            <div className="space-y-2">
              {info.questions.map((q, i) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-4 py-2 border-b last:border-0"
                >
                  <span className="text-sm text-muted-foreground flex-1">{q.text}</span>
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {info.responseOptions[assessment.responses[i]]?.label || 'N/A'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-xl">
          <strong>Disclaimer:</strong> This screening tool is not a diagnostic instrument.
          Results should be discussed with a qualified healthcare provider for proper evaluation and treatment recommendations.
        </div>
      </CardContent>
    </Card>
  );
}
