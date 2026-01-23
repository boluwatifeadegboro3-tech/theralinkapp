import { format } from 'date-fns';
import { TrendingDown, TrendingUp, Minus, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  ClinicalAssessment,
  AssessmentType,
  getAssessmentInfo,
  getSeverityLabel,
  getSeverityBgColor,
  RESPONSE_OPTIONS,
} from '@/hooks/useClinicalAssessments';

interface AssessmentResultsProps {
  assessment: ClinicalAssessment;
  previousAssessment?: ClinicalAssessment;
  onRetake?: () => void;
  showDetails?: boolean;
}

export function AssessmentResults({
  assessment,
  previousAssessment,
  onRetake,
  showDetails = true,
}: AssessmentResultsProps) {
  const info = getAssessmentInfo(assessment.assessment_type);
  const scorePercentage = (assessment.total_score / info.maxScore) * 100;
  
  const trend = previousAssessment
    ? assessment.total_score - previousAssessment.total_score
    : null;

  const TrendIcon = trend === null ? null : trend < 0 ? TrendingDown : trend > 0 ? TrendingUp : Minus;
  const trendColor = trend === null ? '' : trend < 0 ? 'text-green-600' : trend > 0 ? 'text-red-600' : 'text-muted-foreground';
  const trendText = trend === null ? '' : trend < 0 ? 'Improving' : trend > 0 ? 'Needs attention' : 'Stable';

  const getRecommendations = () => {
    const recommendations = [];
    
    if (assessment.severity === 'minimal') {
      recommendations.push({
        icon: CheckCircle,
        text: 'Your symptoms are minimal. Continue with your current self-care practices.',
        color: 'text-green-600',
      });
    } else if (assessment.severity === 'mild') {
      recommendations.push({
        icon: Info,
        text: 'Consider practicing daily mindfulness or relaxation techniques.',
        color: 'text-yellow-600',
      });
      recommendations.push({
        icon: Info,
        text: 'Regular exercise and sleep hygiene may help manage symptoms.',
        color: 'text-yellow-600',
      });
    } else if (assessment.severity === 'moderate') {
      recommendations.push({
        icon: AlertCircle,
        text: 'Consider speaking with a mental health professional.',
        color: 'text-orange-600',
      });
      recommendations.push({
        icon: Info,
        text: 'Continue with the therapeutic tracks and peer support circles.',
        color: 'text-orange-600',
      });
    } else {
      recommendations.push({
        icon: AlertCircle,
        text: 'We strongly recommend consulting a mental health professional.',
        color: 'text-red-600',
      });
      recommendations.push({
        icon: AlertCircle,
        text: 'If you have thoughts of self-harm, please reach out to a crisis line immediately.',
        color: 'text-red-600',
      });
    }

    return recommendations;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {info.name} Results
              <Badge className={getSeverityBgColor(assessment.severity)}>
                {getSeverityLabel(assessment.severity)}
              </Badge>
            </CardTitle>
            <CardDescription>
              Completed {format(new Date(assessment.created_at), 'MMMM d, yyyy')}
            </CardDescription>
          </div>
          {onRetake && (
            <Button variant="outline" size="sm" onClick={onRetake}>
              Retake Assessment
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Score Display */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Your Score</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{assessment.total_score}</span>
              <span className="text-muted-foreground">/ {info.maxScore}</span>
              {TrendIcon && (
                <div className={`flex items-center gap-1 ${trendColor}`}>
                  <TrendIcon className="h-4 w-4" />
                  <span className="text-sm">{trendText}</span>
                </div>
              )}
            </div>
          </div>
          <Progress value={scorePercentage} className="h-3" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Minimal</span>
            <span>Mild</span>
            <span>Moderate</span>
            <span>Severe</span>
          </div>
        </div>

        {/* Recommendations */}
        <div className="space-y-3">
          <h4 className="font-medium">Recommendations</h4>
          <div className="space-y-2">
            {getRecommendations().map((rec, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <rec.icon className={`h-4 w-4 mt-0.5 ${rec.color}`} />
                <span>{rec.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Responses */}
        {showDetails && (
          <div className="space-y-3">
            <h4 className="font-medium">Your Responses</h4>
            <div className="space-y-2">
              {info.questions.map((q, i) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-4 py-2 border-b last:border-0"
                >
                  <span className="text-sm text-muted-foreground flex-1">
                    {q.text}
                  </span>
                  <Badge variant="outline" className="shrink-0">
                    {RESPONSE_OPTIONS[assessment.responses[i]]?.label || 'N/A'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
          <strong>Disclaimer:</strong> This screening tool is not a diagnostic instrument. 
          Results should be discussed with a qualified healthcare provider for proper 
          evaluation and treatment recommendations.
        </div>
      </CardContent>
    </Card>
  );
}
