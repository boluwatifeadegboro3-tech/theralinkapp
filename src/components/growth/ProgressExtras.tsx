import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { LoadFailed } from '@/components/common/LoadFailed';
import { format } from '@/lib/dateFormat';
import {
  assessmentTrends, sleepMoodLink, actionEfficacy,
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

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** A plain one-page summary to print or save as PDF for a GP or another professional. */
export function PrintSummaryCard({ summary, score, className }: { summary: string; score: number | null; className: string }) {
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
    <section className={className}>
      <h2 className="font-display text-[22px] leading-snug text-foreground">{say('Print for a doctor')}</h2>
      <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{say('One page about your last 30 days. You can also save it as a PDF.')}</p>
      <button type="button" onClick={print} disabled={!data} className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full border-[1.5px] border-forest px-5 text-[16px] font-semibold text-forest hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60 dark:border-foreground dark:text-foreground">{say('Print')}</button>
    </section>
  );
}
