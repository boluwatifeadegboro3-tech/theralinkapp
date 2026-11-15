import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import type { Assignment } from './types';

interface ScoreRow { total_score: number; severity: string; created_at: string }

/** What the client actually did for one assignment: when, their own note, and
 *  for check-up questionnaires the first score recorded after assigning. */
export function AssignmentOutcome({ assignment }: { assignment: Assignment }) {
  const { t } = useTranslation('therapist');
  const [score, setScore] = useState<ScoreRow | null>(null);
  const isAssessment = assignment.assignment_type === 'assessment' && !!assignment.suggestion_target;

  useEffect(() => {
    if (!isAssessment) return;
    let cancelled = false;
    supabase
      .from('clinical_assessments')
      .select('total_score, severity, created_at')
      .eq('user_id', assignment.client_id)
      .eq('assessment_type', assignment.suggestion_target!)
      .gte('created_at', assignment.created_at)
      .order('created_at', { ascending: true })
      .limit(1)
      .then(({ data }) => { if (!cancelled) setScore((data?.[0] as ScoreRow) ?? null); });
    return () => { cancelled = true; };
  }, [isAssessment, assignment.client_id, assignment.suggestion_target, assignment.created_at]);

  return (
    <div className="mt-2 space-y-1.5 rounded-xl bg-muted/40 p-3 text-xs">
      {assignment.completed_at && (
        <p className="text-muted-foreground">
          {t('assignmentOutcome.completedOn', 'Completed {{date}}', { date: format(new Date(assignment.completed_at), 'd MMM, HH:mm') })}
        </p>
      )}
      {isAssessment && (
        <p className="text-foreground">
          {score
            ? t('assignmentOutcome.score', 'Score {{score}} · {{severity}}', { score: score.total_score, severity: score.severity })
            : t('assignmentOutcome.noScore', 'No questionnaire answers saved since this was assigned.')}
        </p>
      )}
      <p className="text-foreground whitespace-pre-wrap">
        {assignment.client_notes
          ? <>“{assignment.client_notes}”</>
          : <span className="text-muted-foreground">{t('assignmentOutcome.noNote', 'No note left by the client.')}</span>}
      </p>
    </div>
  );
}
