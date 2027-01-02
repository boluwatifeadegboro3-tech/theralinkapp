import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { LoadFailed } from '@/components/common/LoadFailed';
import { format } from '@/lib/dateFormat';
import {
  assessmentTrends, sleepMoodLink, actionEfficacy,
} from '@/lib/progressExtras';
import { toast } from '@/hooks/use-toast';
import type { SummaryPart } from '@/lib/summaryPdf';
import { useSay } from '@/i18n/plain';
import { useTranslation } from 'react-i18next';
import { CHECKUPS } from '@/lib/checkups';
import { getSeverityLabel, type AssessmentType, type SeverityLevel } from '@/hooks/useClinicalAssessments';

/** The questionnaire's own name, which a doctor will know. */
const FORM: Record<string, string> = { phq9: 'PHQ-9', gad7: 'GAD-7', who5: 'WHO-5', dass21: 'DASS-21' };

function useExtras() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['progress-extras', user?.id],
    enabled: !!user,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const since = new Date(Date.now() - 180 * 86400000).toISOString();
      const [a, c, ac] = await Promise.all([
        supabase.from('clinical_assessments').select('assessment_type, total_score, severity, created_at').eq('user_id', user!.id).order('created_at', { ascending: true }).limit(200),
        supabase.from('check_ins').select('created_at, mood_int, sleep_quality_int').eq('user_id', user!.id).gte('created_at', since).order('created_at', { ascending: true }).limit(1000),
        supabase.from('action_completions').select('action_title, action_source, found_helpful, wellbeing_before, wellbeing_after').eq('user_id', user!.id).gte('completed_at', since).limit(500),
      ]);
      const error = a.error ?? c.error ?? ac.error;
      if (error) throw error;
      const checkIns = (c.data ?? []) as { created_at: string; mood_int: number | null; sleep_quality_int: number | null }[];
      return {
        assessments: assessmentTrends((a.data ?? []) as never),
        sleep: sleepMoodLink(checkIns),
        actions: actionEfficacy((ac.data ?? []) as never),
      };
    },
  });
}

/** One plain page for a doctor or another professional: read here first, then saved as a PDF to print or send. */
export function PrintSummaryCard({ summary, score, className }: { summary: string; score: number | null; className: string }) {
  const say = useSay();
  const { t: tr, i18n } = useTranslation();
  const [saving, setSaving] = useState(false);
  const { data, isError, refetch } = useExtras();
  // A page for a doctor must never quietly leave out what could not be read.
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  const overall = [score != null ? say('Wellbeing score: {{score}}/100. ', { score }).trim() : '', summary || ''].filter(Boolean);
  const parts: SummaryPart[] = data ? [
    { heading: say('Overall'), lines: overall },
    {
      heading: say('Questionnaires'),
      lines: data.assessments.map((a) => [
        `${say(CHECKUPS[a.type as AssessmentType].name)} (${FORM[a.type]}): ${a.count > 1 ? `${a.first} → ${a.latest}` : a.latest}`,
        getSeverityLabel(tr, a.latestSeverity as SeverityLevel, a.type === 'who5'),
        format(new Date(a.latestDate), 'd MMM yyyy'),
      ].join(' · ')),
    },
    { heading: say('Sleep and mood'), lines: data.sleep ? [say('Mood averaged {{low}}/10 after poor sleep and {{good}}/10 after good sleep.', { low: data.sleep.lowSleepMood, good: data.sleep.goodSleepMood })] : [] },
    { heading: say('What helped'), lines: data.actions.map((a) => say('{{title}}: helped {{helpful}} of the {{rated}} times it was rated', { title: a.title, helpful: a.helpful, rated: a.rated })) },
  ].filter((part) => part.lines.length > 0) : [];
  const note = say('Created {{date}}. Self-reported by the client. Not a diagnosis.', { date: format(new Date(), 'd MMM yyyy') });
  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const { saveSummaryPdf } = await import('@/lib/summaryPdf');
      await saveSummaryPdf({ title: say('Theralink wellbeing summary'), note, parts, rtl: i18n.dir() === 'rtl', file: `theralink-summary-${format(new Date(), 'yyyy-MM-dd')}.pdf` });
    } catch {
      toast({ title: say('This could not be saved. Please try again.'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className={className}>
      <h2 className="font-display text-[22px] leading-snug text-foreground">{say('Print for a doctor')}</h2>
      <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{say('One page about your last 30 days. Save it, then print it or send it.')}</p>
      {parts.length > 0 && (
        <div className="mt-4 space-y-4 rounded-[16px] bg-sage-pale/60 px-5 py-5">
          {parts.map((part) => (
            <div key={part.heading}>
              <h3 className="font-sans text-[15px] font-semibold text-forest dark:text-foreground">{part.heading}</h3>
              {part.lines.map((line) => <p key={line} className="mt-1 break-words text-[16px] leading-relaxed text-foreground">{line}</p>)}
            </div>
          ))}
          <p className="text-[14px] text-muted-foreground">{note}</p>
        </div>
      )}
      <button type="button" onClick={() => void save()} disabled={!data || saving} className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full border-[1.5px] border-forest px-5 text-[16px] font-semibold text-forest hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 dark:border-foreground dark:text-foreground">{saving ? say('Saving…') : say('Save as PDF')}</button>
    </section>
  );
}
