import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { ASSESSMENT_TYPES, getAssessmentInfo, getSeverityLabel, reportsSelfHarm, useClinicalAssessments } from '@/hooks/useClinicalAssessments';
import { format } from '@/lib/dateFormat';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { useSay } from '@/i18n/plain';

// Brings the chart with it, so it is fetched only when a result is opened.
const CheckupDetail = lazyWithRetry(() => import('./CheckupDetail'));

/** Check-up results (PHQ-9, GAD-7, DASS-21) the client shares: one row each, the scores and answers inside. */
export function ClientCheckups({ clientId }: { clientId: string }) {
  const say = useSay();
  const { t } = useTranslation('assessments');
  const { assessments, loading, failed, refetch } = useClinicalAssessments(clientId);
  const [open, setOpen] = useState<string | null>(null);
  const groups = ASSESSMENT_TYPES
    .map((type) => ({ type, results: assessments.filter((a) => a.assessment_type === type) }))
    .filter((g) => g.results.length > 0);

  return (
    <section aria-labelledby="checkups-title" className="space-y-2.5">
      <h2 id="checkups-title" className="px-1 font-sans text-[16px] font-semibold text-foreground">{say('Check-up results')}</h2>
      {failed ? <LoadFailed onRetry={() => void refetch()} />
        : loading ? <div className="flex justify-center py-5"><BrandLoader /></div>
        : groups.length === 0 ? <p className="rounded-[22px] border border-card-border bg-card px-5 py-5 text-[16px] text-muted-foreground">{say('None shared yet')}</p>
        : (
          <ul className="divide-y divide-border overflow-hidden rounded-[22px] border border-card-border bg-card">
            {groups.map(({ type, results }) => {
              const latest = results[0];
              const info = getAssessmentInfo(t, type);
              const expanded = open === type;
              return (
                <li key={type}>
                  <button type="button" aria-expanded={expanded} aria-controls={`checkup-${type}`} onClick={() => setOpen(expanded ? null : type)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left sm:px-6 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[20px] leading-snug text-foreground">{info.name}</span>
                      <span className="mt-0.5 block text-[14.5px] text-muted-foreground">
                        {say('{{score}} of {{max}}', { score: latest.total_score, max: info.maxScore })}, {getSeverityLabel(t, latest.severity, type === 'who5')}. {format(new Date(latest.created_at), 'd MMM yyyy')}
                      </span>
                      {results[1] && (
                        <span className="mt-0.5 block text-[14.5px] text-muted-foreground">
                          {say('Before that')}: {say('{{score}} of {{max}}', { score: results[1].total_score, max: info.maxScore })}, {getSeverityLabel(t, results[1].severity, type === 'who5')}. {format(new Date(results[1].created_at), 'd MMM yyyy')}
                        </span>
                      )}
                      {/* Said before opening: a low total must never hide this answer. */}
                      {reportsSelfHarm(type, latest.responses) && (
                        <span className="mt-1 block text-[14.5px] font-semibold text-destructive">{say('Reported thoughts of death or of hurting themselves')}</span>
                      )}
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                  <div id={`checkup-${type}`} hidden={!expanded} className="px-4 pb-5">
                    {expanded && <Suspense fallback={<div className="flex justify-center py-5"><BrandLoader /></div>}><CheckupDetail results={results} /></Suspense>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
    </section>
  );
}
