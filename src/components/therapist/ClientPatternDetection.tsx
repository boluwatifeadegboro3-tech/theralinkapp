import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Brain, Calendar, Tag, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { analyzePatterns, generateInsightsFromPatterns } from '@/lib/patternAnalysis';

interface CheckIn {
  mood_int: number;
  stress_int: number;
  feeling_tags: string[] | null;
  created_at: string;
}

interface ClientPatternDetectionProps {
  checkIns: CheckIn[];
  clientName: string;
}

export function ClientPatternDetection({ checkIns, clientName }: ClientPatternDetectionProps) {
  const { t } = useTranslation('therapist');
  const { patterns, insights } = useMemo(() => {
    const p = analyzePatterns(checkIns);
    const i = generateInsightsFromPatterns(p);
    return { patterns: p, insights: i };
  }, [checkIns]);

  if (checkIns.length < 5) {
    return (
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            {t('clientPatternDetection.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <p className="text-sm text-muted-foreground">
            {t('clientPatternDetection.needMoreCheckins', { name: clientName, count: checkIns.length })}
          </p>
        </CardContent>
      </Card>
    );
  }

  const hasAnyPattern = insights.length > 0 || patterns.recurringFeelings.length > 0 || patterns.preferredCheckInTime;

  if (!hasAnyPattern) {
    return (
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            {t('clientPatternDetection.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <p className="text-sm text-muted-foreground">{t('clientPatternDetection.noPatterns')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" />
          {t('clientPatternDetection.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-3">
        {/* Generated insights */}
        {insights.length > 0 && (
          <div className="space-y-2">
            {insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <Zap className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                <span className="text-foreground">{insight}</span>
              </div>
            ))}
          </div>
        )}

        {/* Preferred check in time */}
        {patterns.preferredCheckInTime && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">
              {t('clientPatternDetection.preferredTimePrefix')} <span className="font-medium text-foreground">{patterns.preferredCheckInTime}</span>
            </span>
          </div>
        )}

        {/* Recurring feelings */}
        {patterns.recurringFeelings.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Tag className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{t('clientPatternDetection.recurringFeelings')}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {patterns.recurringFeelings.map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Stress triggers */}
        {patterns.stressTriggers.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Zap className="h-3.5 w-3.5 text-destructive" />
              <span className="text-xs text-muted-foreground">{t('clientPatternDetection.highStressTriggers')}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {patterns.stressTriggers.map(tag => (
                <Badge key={tag} variant="destructive" className="text-xs">{tag}</Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
