import { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';

interface CheckIn {
  mood_int: number;
  created_at: string;
}

interface Assessment {
  assessment_type: string;
  total_score: number;
  created_at: string;
}

interface DeteriorationAlertProps {
  checkIns: CheckIn[];
  assessments: Assessment[];
}

export function DeteriorationAlert({ checkIns, assessments }: DeteriorationAlertProps) {
  const alerts = useMemo(() => {
    const result: string[] = [];
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Check mood drop ≥ 2 points over 7 days
    const recentCheckIns = checkIns
      .filter(c => new Date(c.created_at) >= sevenDaysAgo)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (recentCheckIns.length >= 2) {
      const earliest = recentCheckIns[0];
      const latest = recentCheckIns[recentCheckIns.length - 1];
      const moodDrop = earliest.mood_int - latest.mood_int;
      if (moodDrop >= 2) {
        result.push(`Mood dropped ${moodDrop} points over the past 7 days (${earliest.mood_int} → ${latest.mood_int})`);
      }
    }

    // Check PHQ-9 score increase ≥ 5
    const phq9Assessments = assessments
      .filter(a => a.assessment_type === 'phq9')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    if (phq9Assessments.length >= 2) {
      const latest = phq9Assessments[0];
      const previous = phq9Assessments[1];
      const increase = latest.total_score - previous.total_score;
      if (increase >= 5) {
        result.push(`PHQ-9 score increased by ${increase} points (${previous.total_score} → ${latest.total_score})`);
      }
    }

    return result;
  }, [checkIns, assessments]);

  if (alerts.length === 0) return null;

  return (
    <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 space-y-2">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
        <p className="text-sm font-semibold text-destructive">Deterioration Alert</p>
      </div>
      <ul className="space-y-1">
        {alerts.map((alert, i) => (
          <li key={i} className="text-xs text-destructive/80 flex items-start gap-1.5">
            <span className="mt-0.5">•</span>
            {alert}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Consider checking in with this client or reviewing their recent entries.
      </p>
    </div>
  );
}
