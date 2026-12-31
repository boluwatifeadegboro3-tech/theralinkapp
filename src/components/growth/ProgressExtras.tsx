import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { getSeverityLabel, reportsSelfHarm, useClinicalAssessments } from '@/hooks/useClinicalAssessments';
import { CHECKUPS, checkupBefore, checkupChange, type CheckupChange } from '@/lib/checkups';
import { format } from '@/lib/dateFormat';
import {
  assessmentTrends, sleepMoodLink, bounceBack, actionEfficacy, homeworkSummary,
} from '@/lib/progressExtras';
import { useSay } from '@/i18n/plain';

const NAMES: Record<string, { name: string; what: string; max: number; higherIsBetter?: boolean }> = {
  phq9: { name: 'PHQ-9', what: 'Mood check', max: 27 },
  gad7: { name: 'GAD-7', what: 'Anxiety check', max: 21 },
  who5: { name: 'WHO-5', what: 'Wellbeing check', max: 25, higherIsBetter: true },
  dass21: { name: 'DASS-21', what: 'Mood, anxiety and stress', max: 63 },
};
/** What a result level means for each check-up, in plain words. WHO-5 runs the
 * other way (a "moderate" result there means low wellbeing). */
const RESULT: Record<string, Record<string, string>> = {
  phq9: { minimal: 'Few or no signs of low mood', mild: 'Mild low mood', moderate: 'Moderate low mood', moderately_severe: 'Fairly high low mood', severe: 'High low mood' },
  gad7: { minimal: 'Few or no signs of anxiety', mild: 'Mild anxiety', moderate: 'Moderate anxiety', severe: 'High anxiety' },
  who5: { minimal: 'Good wellbeing', mild: 'Wellbeing a little low', moderate: 'Low wellbeing', moderately_severe: 'Low wellbeing', severe: 'Very low wellbeing' },
  dass21: { minimal: 'Few or no signs', mild: 'Mild', moderate: 'Moderate', moderately_severe: 'Fairly high', severe: 'High', normal: 'Few or no signs' },
};
const sev = (type: string, s: string) => RESULT[type]?.[s] ?? s.replace(/_/g, ' ');

const CHANGE: Record<CheckupChange, string> = { lighter: 'A little lighter than last time', same: 'About the same as last time', heavier: 'A little heavier than last time' };
const card = 'rounded-[20px] border border-border bg-card p-5 sm:p-6';
const cardTitle = 'font-display text-[22px] leading-snug text-foreground';

function useExtras() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['progress-extras', user?.id],
    enabled: !!user,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const since = new Date(Date.now() - 180 * 86400000).toISOString();
      const [a, c, ac, hw] = await Promise.all([
        supabase.from('clinical_assessments').select('assessment_type, total_score, severity, created_at').eq('user_id', user!.id).order('created_at', { ascending: true }).limit(200),
        supabase.from('check_ins').select('created_at, mood_int, sleep_quality_int').eq('user_id', user!.id).gte('created_at', since).order('created_at', { ascending: true }).limit(1000),
        supabase.from('action_completions').select('action_title, action_source, found_helpful, wellbeing_before, wellbeing_after').eq('user_id', user!.id).gte('completed_at', since).limit(500),
        supabase.from('therapist_assignments').select('status, completed_at').eq('client_id', user!.id).limit(200),
      ]);
      const error = a.error ?? c.error ?? ac.error ?? hw.error;
      if (error) throw error;
      const checkIns = (c.data ?? []) as { created_at: string; mood_int: number | null; sleep_quality_int: number | null }[];
      return {
        assessments: assessmentTrends((a.data ?? []) as never),
        sleep: sleepMoodLink(checkIns),
        bounce: bounceBack(checkIns),
        actions: actionEfficacy((ac.data ?? []) as never),
        homework: homeworkSummary((hw.data ?? []) as never),
      };
    },
  });
}

/** The latest of each check-up, in words. Scores stay inside the person's own answers, for a doctor. */
export function AssessmentProgressCard() {
  const say = useSay();
  const { t } = useTranslation('assessments');
  const { assessments, loading, failed, refetch } = useClinicalAssessments();
  if (failed) return <LoadFailed onRetry={() => void refetch()} />;
  if (loading) return <BrandLoader />;
  const latest = assessments.filter((a, i) => assessments.findIndex((b) => b.assessment_type === a.assessment_type) === i);
  return (
    <section className={card}>
      <h2 className={cardTitle}>{say('Your check-ups')}</h2>
      {latest.length > 0 ? (
        <ul className="mt-2 divide-y divide-border">
          {latest.map((a) => {
            const change = checkupChange(a, checkupBefore(assessments, a));
            return (
              <li key={a.id} className="py-4">
                <p className="text-[14px] text-muted-foreground">{say(CHECKUPS[a.assessment_type].name)} · {format(new Date(a.created_at), 'd MMMM')}</p>
                {/* After an answer about self-harm no level is shown, only help. */}
                {reportsSelfHarm(a.assessment_type, a.responses) ? (
                  <Link to="/get-help" className="mt-0.5 inline-flex min-h-11 items-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{t('results.selfHarmPlan', 'Open crisis help and my safety plan')}</Link>
                ) : (
                  <>
                    <p className="mt-0.5 text-[17px] font-semibold text-foreground">{getSeverityLabel(t, a.severity, a.assessment_type === 'who5')}</p>
                    {change && <p className="mt-0.5 text-[15px] text-muted-foreground">{say(CHANGE[change])}</p>}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{say('None taken yet. Your first one becomes the starting point.')}</p>
      )}
      <Link to="/assessment" className="mt-1 inline-flex min-h-11 items-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('See your check-ups')}</Link>
    </section>
  );
}

/** Sleep and mood, getting over hard days, and practices from a therapist: each a plain sentence, only when there is enough behind it. */
export function HowYouCopeCard() {
  const say = useSay();
  const { data, isError, refetch } = useExtras();
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  if (!data) return <BrandLoader />;
  const { sleep, bounce, homework } = data;
  const better = sleep ? sleep.goodSleepMood - sleep.lowSleepMood : 0;
  const faster = bounce ? bounce.earlierDays - bounce.recentDays : 0;
  const rows = [
    sleep && [say('Sleep and mood'), better >= 1 ? say('You feel better after a good night.') : better <= -1 ? say('Sleep has not lifted your mood so far.') : say('You feel much the same after a good or a bad night.')],
    bounce && [say('After a hard day'), faster >= 1 ? say('You get back to better days sooner than before.') : faster <= -1 ? say('Getting back to better days is taking longer than before.') : say('You get back to better days about as quickly as before.')],
    homework && [say('From your therapist'), homework.done === homework.total ? say('You have done everything they sent.') : say('{{done}} of {{total}} done', { done: homework.done, total: homework.total })],
  ].filter((r): r is string[] => !!r);
  return (
    <section className={card}>
      <h2 className={cardTitle}>{say('Sleep and bouncing back')}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{say('Shows after a few more check-ins with a sleep rating.')}</p>
      ) : (
        <dl className="mt-2 divide-y divide-border">
          {rows.map(([label, text]) => (
            <div key={label} className="py-4 last:pb-0">
              <dt className="text-[15px] text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 text-[17px] leading-relaxed text-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** A plain one-page summary to print or save as PDF for a GP or another professional. */
export function PrintSummaryButton({ summary, score }: { summary: string; score: number | null }) {
  const say = useSay();
  const { data, isError, refetch } = useExtras();
  // A page for a doctor must never quietly leave out what could not be read.
  if (isError && !data) return <LoadFailed onRetry={() => void refetch()} />;
  const print = () => {
    // A hidden frame instead of window.open: popups are blocked on phones and
    // installed apps, which made this button silently do nothing.
    document.getElementById('tl-print-frame')?.remove();
    const frame = document.createElement('iframe');
    frame.id = 'tl-print-frame';
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    document.body.appendChild(frame);
    const w = frame.contentWindow;
    if (!w) return;
    const rows = (data?.assessments ?? []).map((t) => `<tr><td>${NAMES[t.type].what} (${NAMES[t.type].name})</td><td>${t.count > 1 ? `${t.first} → ${t.latest}` : t.latest}</td><td>${esc(sev(t.type, t.latestSeverity))}</td><td>${format(new Date(t.latestDate), 'd MMM yyyy')}</td></tr>`).join('');
    const helps = (data?.actions ?? []).map((a) => `<li>${esc(say('{{title}}: helped {{helpful}} of the {{rated}} times it was rated', { title: a.title, helpful: a.helpful, rated: a.rated }))}</li>`).join('');
    w.document.open();
    w.document.write(`<!doctype html><html><head><title>${esc(say('Theralink summary'))}</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;color:#1a1a1a;line-height:1.5}h1{font-size:20px}h2{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#555;margin-top:24px}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}small{color:#666}</style></head><body>
<h1>${esc(say('Theralink wellbeing summary'))}</h1><small>${esc(say('Created {{date}}. Self-reported by the client. Not a diagnosis.', { date: format(new Date(), 'd MMM yyyy') }))}</small>
<h2>${esc(say('Overall'))}</h2><p>${score != null ? say('Wellbeing score: {{score}}/100. ', { score }) : ''}${esc(summary || '')}</p>
${rows ? `<h2>${esc(say('Questionnaires'))}</h2><table><tr><th>${esc(say('Measure'))}</th><th>${esc(say('Score'))}</th><th>${esc(say('Latest level'))}</th><th>${esc(say('Date'))}</th></tr>${rows}</table>` : ''}
${data?.sleep ? `<h2>${esc(say('Sleep and mood'))}</h2><p>${esc(say('Mood averaged {{low}}/10 after poor sleep and {{good}}/10 after good sleep.', { low: data.sleep.lowSleepMood, good: data.sleep.goodSleepMood }))}</p>` : ''}
${helps ? `<h2>${esc(say('What helped'))}</h2><ul>${helps}</ul>` : ''}
</body></html>`);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 250);
  };
  return (
    <button type="button" onClick={print} disabled={!data} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm hover:bg-muted/40">
      <span>
        <span className="block text-sm font-medium text-foreground">{say('Print a summary')}</span>
        <span className="block text-xs text-muted-foreground">{say('One page for your GP or another professional. Save as PDF from the print screen.')}</span>
      </span>
      <Printer className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
