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
    <li className="py-4 first:pt-2 last:pb-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{label.what}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{label.name} · last taken {format(new Date(t.latestDate), 'd MMM')}{t.count > 1 ? ` · ${t.count} times` : ''}</p>
        </div>
        <p className="shrink-0 font-display text-2xl leading-none tabular-nums text-foreground">
          {t.count > 1 && <span className="text-base text-muted-foreground">{t.first} → </span>}{t.latest}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium capitalize text-foreground">{sev(t.latestSeverity)}</span>
        {t.count > 1 && t.firstSeverity !== t.latestSeverity && (
          <span className="text-[11px] capitalize text-muted-foreground">was {sev(t.firstSeverity)}</span>
        )}
        {t.improved !== null && (
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${t.improved ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>{t.improved ? 'Improved since your first' : 'Harder than your first'}</span>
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
      <CardHeader icon={ClipboardCheck} title="Your questionnaires" />
      {data.assessments.length ? (
        <ul className="mt-2 divide-y divide-border">{data.assessments.map((t) => <AssessmentRowView key={t.type} t={t} />)}</ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">You haven't taken one yet. Taking one now gives you a starting point to compare against later.</p>
      )}
      <Link to="/assessment" className="mt-3 inline-flex rounded-full border border-border px-3 py-1.5 text-xs font-medium text-primary hover:border-primary/40">{data.assessments.length ? 'Take one again' : 'Take a questionnaire'}</Link>
    </section>
  );
}

/** Mind-body link, bounce-back speed, steady/hard day split and homework — each only when the data backs it. */
export function HowYouCopeCard({ daily = [] }: { daily?: { entries: number; state?: string | null }[] }) {
  const { data } = useExtras();
  if (!data) return null;
  const { sleep, bounce, homework } = data;
  const counted = daily.filter((d) => d.entries > 0);
  const steady = counted.filter((d) => d.state === 'steady').length;
  const hard = counted.filter((d) => d.state === 'hard').length;
  const hasDays = counted.length >= 3;
  if (!sleep && !bounce && !homework && !hasDays) {
    return (
      <section className="rounded-2xl border border-dashed border-border bg-card p-5 sm:p-6">
        <p className="text-sm leading-6 text-muted-foreground">This fills in after a few more check-ins that include your sleep and mood. Nothing is guessed.</p>
      </section>
    );
  }
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <CardHeader icon={Activity} title="Recovery and steadiness" />
      {hasDays && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Your days</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[['With an entry', counted.length], ['Steadier', steady], ['Harder', hard]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-muted/40 px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">{l}</div>
                <div className="mt-0.5 font-display text-xl tabular-nums text-foreground">{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="mt-5 divide-y divide-border">
        {sleep && (
          <div className="py-4 first:pt-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Sleep and mood</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-border px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">Mood after poor sleep</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{sleep.lowSleepMood}<span className="text-xs text-muted-foreground">/10</span></div>
                <div className="text-[11px] text-muted-foreground">{sleep.lowCount} check-ins</div>
              </div>
              <div className="rounded-xl border border-border px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">Mood after good sleep</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{sleep.goodSleepMood}<span className="text-xs text-muted-foreground">/10</span></div>
                <div className="text-[11px] text-muted-foreground">{sleep.goodCount} check-ins</div>
              </div>
            </div>
          </div>
        )}
        {bounce && (
          <div className="py-4 first:pt-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Bouncing back after a hard day</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-border px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">Earlier on</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{bounce.earlierDays} <span className="text-xs text-muted-foreground">days</span></div>
              </div>
              <div className="rounded-xl border border-border px-3 py-2.5">
                <div className="text-[11px] text-muted-foreground">Recently</div>
                <div className="mt-0.5 font-display text-xl tabular-nums">{bounce.recentDays} <span className="text-xs text-muted-foreground">days</span></div>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">Based on {bounce.episodes} hard days</p>
          </div>
        )}
        {homework && (
          <div className="py-4 first:pt-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">From your therapist</p>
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
    const rows = (data?.assessments ?? []).map((t) => `<tr><td>${NAMES[t.type].what} (${NAMES[t.type].name})</td><td>${t.count > 1 ? `${t.first} → ${t.latest}` : t.latest}</td><td>${esc(sev(t.latestSeverity))}</td><td>${format(new Date(t.latestDate), 'd MMM yyyy')}</td></tr>`).join('');
    const helps = (data?.actions ?? []).map((a) => `<li>${esc(a.title)} — helped ${a.helpful} of ${a.rated} times</li>`).join('');
    w.document.open();
    w.document.write(`<!doctype html><html><head><title>Theralink summary</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;color:#1a1a1a;line-height:1.5}h1{font-size:20px}h2{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#555;margin-top:24px}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}small{color:#666}</style></head><body>
<h1>Theralink wellbeing summary</h1><small>Created ${format(new Date(), 'd MMM yyyy')}. Self-reported by the client. Not a diagnosis.</small>
<h2>Overall</h2><p>${score != null ? `Wellbeing score: ${score}/100. ` : ''}${esc(summary || '')}</p>
${rows ? `<h2>Questionnaires</h2><table><tr><th>Measure</th><th>Score</th><th>Latest level</th><th>Date</th></tr>${rows}</table>` : ''}
${data?.sleep ? `<h2>Sleep and mood</h2><p>Mood averaged ${data.sleep.lowSleepMood}/10 after poor sleep and ${data.sleep.goodSleepMood}/10 after good sleep.</p>` : ''}
${helps ? `<h2>What helped</h2><ul>${helps}</ul>` : ''}
</body></html>`);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 250);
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
