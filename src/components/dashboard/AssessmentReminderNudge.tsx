import { Link } from 'react-router-dom';
import { ClipboardCheck, Clock, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useClinicalAssessments } from '@/hooks/useClinicalAssessments';

export function AssessmentReminderNudge() {
  const { stats, loading } = useClinicalAssessments();

  if (loading) return null;

  // Check if any assessment is due (2+ weeks since last one)
  const dueAssessments: string[] = [];
  
  if (stats.phq9.isDue) dueAssessments.push('PHQ-9');
  if (stats.gad7.isDue) dueAssessments.push('GAD-7');
  if (stats.who5.isDue) dueAssessments.push('WHO-5');

  // Only show if at least one assessment is due AND user has completed at least one before
  const hasCompletedBefore = stats.phq9.count > 0 || stats.gad7.count > 0 || stats.who5.count > 0;
  
  if (dueAssessments.length === 0 || !hasCompletedBefore) {
    return null;
  }

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-accent/30">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <ClipboardCheck className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-foreground">Bi-weekly Check-in Due</h3>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>2+ weeks ago</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Time for your regular mental health check-in. Track your progress with {dueAssessments.join(', ')}.
            </p>
            <Link to="/assessment">
              <Button variant="hero" size="sm">
                Take Assessment
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
