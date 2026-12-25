import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { Brain, Heart, Smile, ChevronRight, Calendar, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ClinicalAssessment,
  AssessmentType,
  getAssessmentInfo,
  getSeverityLabel,
  getSeverityBgColor,
} from '@/hooks/useClinicalAssessments';
import { AssessmentResults } from './AssessmentResults';
import { AssessmentTrendChart } from './AssessmentTrendChart';
import { useSay } from '@/i18n/plain';

interface AssessmentHistoryProps {
  assessments: ClinicalAssessment[];
  onSelectAssessment?: (assessment: ClinicalAssessment) => void;
}

export function AssessmentHistory({ assessments, onSelectAssessment }: AssessmentHistoryProps) {
  const say = useSay();
  const { t } = useTranslation('assessments');
  const [selectedType, setSelectedType] = useState<AssessmentType>('phq9');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredAssessments = assessments.filter(a => a.assessment_type === selectedType);
  const isInverted = selectedType === 'who5';
  // No longer offered, so its tab shows only for someone who has past results.
  const hasWho5 = assessments.some((a) => a.assessment_type === 'who5');

  const getIcon = (type: AssessmentType) => {
    if (type === 'phq9') return Heart;
    if (type === 'who5') return Smile;
    return Brain;
  };

  const getTrend = (index: number) => {
    if (index >= filteredAssessments.length - 1) return null;
    const current = filteredAssessments[index];
    const previous = filteredAssessments[index + 1];
    const diff = current.total_score - previous.total_score;
    
    // For WHO-5, higher scores are better
    if (isInverted) {
      return diff > 0 ? 'improving' : diff < 0 ? 'worsening' : 'stable';
    }
    return diff < 0 ? 'improving' : diff > 0 ? 'worsening' : 'stable';
  };

  return (
    <div className="space-y-6">
      <Tabs value={selectedType} onValueChange={(v) => setSelectedType(v as AssessmentType)}>
        <TabsList className={`grid w-full ${hasWho5 ? 'grid-cols-4' : 'grid-cols-3'}`}>
          <TabsTrigger value="phq9" className="flex items-center gap-2">
            <Heart className="h-4 w-4" />
            <span className="hidden sm:inline">{say('PHQ-9')}</span>
          </TabsTrigger>
          <TabsTrigger value="gad7" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            <span className="hidden sm:inline">{say('GAD-7')}</span>
          </TabsTrigger>
          <TabsTrigger value="dass21" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            <span className="hidden sm:inline">DASS-21</span>
          </TabsTrigger>
          {hasWho5 && (
            <TabsTrigger value="who5" className="flex items-center gap-2">
              <Smile className="h-4 w-4" />
              <span className="hidden sm:inline">WHO-5</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value={selectedType} className="mt-6 space-y-6">
          {/* Trend Chart */}
          <AssessmentTrendChart assessments={assessments} type={selectedType} />

          {/* Assessment List */}
          <Card>
            <CardHeader>
              <CardTitle>{t('history.cardTitle')}</CardTitle>
              <CardDescription>
                {t('history.countLabel', { count: filteredAssessments.length, name: getAssessmentInfo(t, selectedType).name })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredAssessments.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    {t('history.noneYet', { name: getAssessmentInfo(t, selectedType).name })}
                  </p>
                  <Link to={`/assessment/${selectedType}`}>
                    <Button>{t('history.takeFirst')}</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredAssessments.map((assessment, index) => {
                    const info = getAssessmentInfo(t, assessment.assessment_type);
                    const Icon = getIcon(assessment.assessment_type);
                    const trend = getTrend(index);
                    // For WHO-5, flip the icons since higher is better
                    const TrendIcon = trend === 'improving' 
                      ? (isInverted ? TrendingUp : TrendingDown) 
                      : trend === 'worsening' 
                        ? (isInverted ? TrendingDown : TrendingUp) 
                        : Minus;
                    const isExpanded = expandedId === assessment.id;

                    return (
                      <div key={assessment.id}>
                        <div
                          className={`p-4 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50 ${
                            isExpanded ? 'bg-muted/50' : ''
                          }`}
                          onClick={() => setExpandedId(isExpanded ? null : assessment.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-full bg-primary/10">
                                <Icon className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {t('history.scoreLabel', { score: assessment.total_score, max: info.maxScore })}
                                  </span>
                                  <Badge className={getSeverityBgColor(assessment.severity, isInverted)}>
                                    {getSeverityLabel(t, assessment.severity, isInverted)}
                                  </Badge>
                                  {trend && (
                                    <TrendIcon
                                      className={`h-4 w-4 ${
                                        trend === 'improving'
                                          ? 'text-green-600'
                                          : trend === 'worsening'
                                          ? 'text-red-600'
                                          : 'text-muted-foreground'
                                      }`}
                                    />
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Calendar className="h-3 w-3" />
                                  {format(new Date(assessment.created_at), 'MMMM d, yyyy')}
                                </div>
                              </div>
                            </div>
                            <ChevronRight
                              className={`h-5 w-5 text-muted-foreground transition-transform ${
                                isExpanded ? 'rotate-90' : ''
                              }`}
                            />
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-2 ml-4">
                            <AssessmentResults
                              assessment={assessment}
                              previousAssessment={filteredAssessments[index + 1]}
                              showDetails={true}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
