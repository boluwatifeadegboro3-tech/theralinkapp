import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Activity, Printer } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { CardHeader } from '@/components/growth/CardHeader';
import { format } from '@/lib/dateFormat';
import {
  assessmentTrends, sleepMoodLink, bounceBack, actionEfficacy, homeworkSummary,
  type AssessmentTrend,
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
      const [a, c, ac, hw] = await Promise.all([
        supabase.from('clinical_assessments').select('assessment_type, total_score, severity, created_at').eq('user_id', user!.id).order('created_at', { ascending: true }).limit(200),
        supabase.from('check_ins').select('created_at, mood_int, sleep_quality_int').eq('user_id', user!.id).gte('created_at', since).order('created_at', { ascending: true }).limit(1000),
        supabase.from('action_completions').select('action_title, action_source, found_helpful, wellbeing_before, wellbeing_after').eq('user_id', user!.id).gte('completed_at', since).limit(500),
        supabase.from('therapist_assignments').select('status, completed_at').eq('client_id', user!.id).limit(200),
      ]);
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

function AssessmentRowView({ t }: { t: AssessmentTrend }) {
  const say = useSay();
  const label = NAMES[t.type];
  return (
    <li className="py-4 first:pt-2 last:pb-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-medium text-foreground">{label.what}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{say('Last taken {{date}}', { date: format(new Date(t.latestDate), 'd MMM') })}{t.count > 1 ? say(' · taken {{number}} times', { number: t.count }) : ''}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display text-2xl leading-none tabular-nums text-foreground">
            {t.count > 1 && <span className="text-base text-muted-foreground">{t.first} → </span>}{t.latest}
            <span className="text-xs text-muted-foreground"> /{label.max}</span>
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">{label.higherIsBetter ? say('Higher is better') : say('Lower is better')}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium text-foreground">{sev(t.type, t.latestSeverity)}</span>
        {t.count > 1 && t.firstSeverity !== t.latestSeverity && (
          <span className="text-[12px] text-muted-foreground">{say('was {{sev}}', { sev: sev(t.type, t.firstSeverity).toLowerCase() })}</span>
        )}
        {t.improved !== null && (
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${t.improved ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>{t.improved ? say('Improved since your first') : say('Harder than your first')}</span>
        )}
      </div>
    </li>
  );
}

export function AssessmentProgressCard() {
  const say = useSay();
  const { data } = useExtras();
  if (!data) return null;
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <CardHeader icon={ClipboardCheck} title={say('Your questionnaires')} />
      {data.assessments.length ? (
        <ul className="mt-2 divide-y divide-border">{data.assessments.map((t) => <AssessmentRowView key={t.type} t={t} />)}</ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">{say('None taken yet. Your first one becomes the starting point.')}</p>
      )}
      <Link to="/assessment" className="mt-3 inline-flex rounded-full border border-border px-3 py-1.5 text-xs font-medium text-primary hover:border-primary/40">{data.assessments.length ? say('Take one again') : say('Take a questionnaire')}</Link>
    </section>
  );
}

/** Mind-body link, bounce-back speed, steady/hard day split and homework — each only when the data backs it. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- daily kept for callers
export function HowYouCopeCard(_props: { daily?: { entries: number; state?: string | null }[] }) {
  const say = useSay();
  const { data } = useExtras();
  if (!data) return null;
  const { sleep, bounce, homework } = data;
  if (!sleep && !bounce && !homework) {
    return (
      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
        <CardHeader icon={Activity} title={say('Sleep and bouncing back')} />
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{say('Shows after a few more check-ins with a sleep rating.')}</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <CardHeader icon={Activity} title={say('Sleep and bouncing back')} />
      <div className="mt-5 divide-y divide-border">
        {sleep && (
          <div className="py-4 first:pt-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{say('Sleep and mood')}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-muted/40 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">{say('Mood after poor sleep')}</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{sleep.lowSleepMood}<span className="text-xs text-muted-foreground">/10</span></div>
                <div className="text-[11px] text-muted-foreground">{say('{{lowCount}} check-ins', { lowCount: sleep.lowCount })}</div>
              </div>
              <div className="rounded-lg bg-muted/40 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">{say('Mood after good sleep')}</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{sleep.goodSleepMood}<span className="text-xs text-muted-foreground">/10</span></div>
                <div className="text-[11px] text-muted-foreground">{say('{{goodCount}} check-ins', { goodCount: sleep.goodCount })}</div>
              </div>
            </div>
          </div>
        )}
        {bounce && (
          <div className="py-4 first:pt-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{say('Bouncing back after a hard day')}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-muted/40 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">{say('Earlier on')}</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{bounce.earlierDays} <span className="text-xs text-muted-foreground">{say('days')}</span></div>
              </div>
              <div className="rounded-lg bg-muted/40 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">{say('Recently')}</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{bounce.recentDays} <span className="text-xs text-muted-foreground">{say('days')}</span></div>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">{say('Based on {{episodes}} hard days', { episodes: bounce.episodes })}</p>
          </div>
        )}
        {homework && (
          <div className="py-4 first:pt-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{say('From your therapist')}</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(homework.done / homework.total) * 100}%` }} /></div>
              <span className="shrink-0 text-xs text-muted-foreground">{say('{{done}} of {{total}} done', { done: homework.done, total: homework.total })}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** A plain one-page summary to print or save as PDF for a GP or another professional. */
export function PrintSummaryButton({ summary, score }: { summary: string; score: number | null }) {
  const say = useSay();
  const { data } = useExtras();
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
    <button type="button" onClick={print} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm hover:bg-muted/40">
      <span>
        <span className="block text-sm font-medium text-foreground">{say('Print a summary')}</span>
        <span className="block text-xs text-muted-foreground">{say('One page for your GP or another professional. Save as PDF from the print screen.')}</span>
      </span>
      <Printer className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
