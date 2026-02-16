import { Card, CardContent } from '@/components/ui/card';
import { Lightbulb, Calendar, Brain, Clock } from 'lucide-react';
import type { DetectedPatterns } from '@/lib/patternAnalysis';

interface PatternInsightsProps {
  patterns: DetectedPatterns;
  insights: string[];
}

export function PatternInsights({ patterns, insights }: PatternInsightsProps) {
  if (insights.length === 0 && !patterns.preferredCheckInTime) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
        <Brain className="h-5 w-5 text-primary" />
        Pattern Insights
      </h2>

      <div className="space-y-3">
        {insights.map((insight, i) => (
          <Card key={i}>
            <CardContent className="p-4 flex items-start gap-3">
              <Lightbulb className="h-4 w-4 text-warning mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">{insight}</p>
            </CardContent>
          </Card>
        ))}

        {patterns.preferredCheckInTime && (
          <Card>
            <CardContent className="p-4 flex items-start gap-3">
              <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">
                You typically check in during the <span className="font-semibold">{patterns.preferredCheckInTime}</span>.
              </p>
            </CardContent>
          </Card>
        )}

        {patterns.recurringFeelings.length > 0 && (
          <Card>
            <CardContent className="p-4 flex items-start gap-3">
              <Calendar className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">
                Your most recurring feelings: <span className="font-semibold">{patterns.recurringFeelings.join(', ')}</span>
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
