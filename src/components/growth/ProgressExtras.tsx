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

const NAMES: Record<string, { name: string; what: string }> = {
  phq9: { name: 'PHQ-9', what: 'Low mood' },
  gad7: { name: 'GAD-7', what: 'Anxiety' },
  who5: { name: 'WHO-5', what: 'Wellbeing' },
  dass21: { name: 'DASS-21', what: 'Stress, anxiety & mood' },
  core10: { name: 'CORE-10', what: 'Overall distress' },
};
const sev = (s: string) => s.replace(/_/g, ' ');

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
        supabase.from('action_completions').select('action_title, found_helpful, wellbeing_before, wellbeing_after').eq('user_id', user!.id).gte('completed_at', since).limit(500),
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
  const label = NAMES[t.type];
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label.what} <span className="font-normal text-muted-foreground">· {label.name}</span></p>
        <p className="mt-0.5 text-xs capitalize text-muted-foreground">
          {t.count > 1 ? `${sev(t.firstSeverity)} → ${sev(t.latestSeverity)}` : sev(t.latestSeverity)} · {format(new Date(t.latestDate), 'd MMM')}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-display text-lg leading-none text-foreground">{t.count > 1 ? <><span className="text-muted-foreground">{t.first} → </span>{t.latest}</> : t.latest}</p>
        {t.improved !== null && (
          <p className={`mt-1 text-[11px] font-medium ${t.improved ? 'text-primary' : 'text-destructive'}`}>{t.improved ? 'Improved' : 'Harder'} ({t.change > 0 ? '+' : ''}{t.change})</p>
        )}
      </div>
    </li>
  );
}

export function AssessmentProgressCard() {
  const { data } = useExtras();
  if (!data) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader icon={ClipboardCheck} title="Your questionnaires" subtitle="Standard questionnaires therapists use, comparing your first and latest answers." />
      {data.assessments.length ? (
        <ul className="mt-3 divide-y divide-border">{data.assessments.map((t) => <AssessmentRowView key={t.type} t={t} />)}</ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">You haven't taken one yet. Taking one now gives you a starting point to compare against later.</p>
      )}
      <Link to="/assessments" className="mt-3 inline-block text-xs font-medium text-primary">{data.assessments.length ? 'Take one again' : 'Take a questionnaire'}</Link>
    </section>
  );
}

/** Mind-body link, bounce-back speed, what worked and homework — each line only when the data backs it. */
export function HowYouCopeCard() {
  const { data } = useExtras();
  if (!data) return null;
  const { sleep, bounce, actions, homework } = data;
  if (!sleep && !bounce && !actions.length && !homework) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader icon={Activity} title="How you cope" subtitle="From your own check-ins and the steps you rated." />
      <div className="mt-4 space-y-5">
        {sleep && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sleep and mood</p>
            <p className="mt-1.5 text-sm text-foreground">After poor sleep your mood averaged <b>{sleep.lowSleepMood}/10</b>; after good sleep, <b>{sleep.goodSleepMood}/10</b>.</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{sleep.lowCount} poor-sleep and {sleep.goodCount} good-sleep check-ins</p>
          </div>
        )}
        {bounce && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bouncing back</p>
            <p className="mt-1.5 text-sm text-foreground">
              After a hard day, getting back to a steadier day took about <b>{bounce.earlierDays} days</b> earlier on and <b>{bounce.recentDays} days</b> recently.
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Based on {bounce.episodes} hard days</p>
          </div>
        )}
        {actions.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Steps you said helped</p>
            <ul className="mt-2 space-y-2">
              {actions.map((a) => (
                <li key={a.title} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate text-foreground">{a.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">helped {a.helpful} of {a.rated}{a.avgLift !== null && a.avgLift > 0 ? ` · +${a.avgLift} after` : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {homework && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">From your therapist</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(homework.done / homework.total) * 100}%` }} /></div>
              <span className="shrink-0 text-xs text-muted-foreground">{homework.done} of {homework.total} done</span>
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
  const { data } = useExtras();
  const print = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const rows = (data?.assessments ?? []).map((t) => `<tr><td>${NAMES[t.type].what} (${NAMES[t.type].name})</td><td>${t.count > 1 ? `${t.first} → ${t.latest}` : t.latest}</td><td>${esc(sev(t.latestSeverity))}</td><td>${format(new Date(t.latestDate), 'd MMM yyyy')}</td></tr>`).join('');
    const helps = (data?.actions ?? []).map((a) => `<li>${esc(a.title)} — helped ${a.helpful} of ${a.rated} times</li>`).join('');
    w.document.write(`<!doctype html><html><head><title>Theralink summary</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;color:#1a1a1a;line-height:1.5}h1{font-size:20px}h2{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#555;margin-top:24px}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}small{color:#666}</style></head><body>
<h1>Theralink wellbeing summary</h1><small>Created ${format(new Date(), 'd MMM yyyy')}. Self-reported by the client. Not a diagnosis.</small>
<h2>Overall</h2><p>${score != null ? `Wellbeing score: ${score}/100. ` : ''}${esc(summary || '')}</p>
${rows ? `<h2>Questionnaires</h2><table><tr><th>Measure</th><th>Score</th><th>Latest level</th><th>Date</th></tr>${rows}</table>` : ''}
${data?.sleep ? `<h2>Sleep and mood</h2><p>Mood averaged ${data.sleep.lowSleepMood}/10 after poor sleep and ${data.sleep.goodSleepMood}/10 after good sleep.</p>` : ''}
${helps ? `<h2>What helped</h2><ul>${helps}</ul>` : ''}
</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };
  return (
    <button type="button" onClick={print} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm hover:bg-muted/40">
      <span>
        <span className="block text-sm font-medium text-foreground">Print a summary</span>
        <span className="block text-xs text-muted-foreground">One page for your GP or another professional. Save as PDF from the print screen.</span>
      </span>
      <Printer className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
