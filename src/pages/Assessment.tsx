import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { LoadFailed } from '@/components/common/LoadFailed';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { AssessmentQuestionnaire } from '@/components/assessments/AssessmentQuestionnaire';
import { CheckupResult } from '@/components/assessments/CheckupResult';
import { CHECKUPS } from '@/lib/checkups';
import {
  getSeverityLabel, OFFERED_ASSESSMENT_TYPES, reportsSelfHarm, useClinicalAssessments, type ClinicalAssessment, type AssessmentType,
} from '@/hooks/useClinicalAssessments';

const TITLE = 'mt-3 font-display text-[34px] font-normal leading-tight text-foreground';
const LIST = 'overflow-hidden rounded-[22px] border border-card-border bg-card';
const ITEM = 'tap flex min-h-[72px] items-center justify-between gap-4 border-b border-border/60 px-5 py-3.5 last:border-0 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring';

/** Check-ups: the newest result in one sentence, one page per check-up, and every past result. */
export default function Assessment() {
  const { t } = useTranslation('assessments');
  const say = useSay();
  const { type } = useParams<{ type: string }>();
  const [params] = useSearchParams();
  const [answering, setAnswering] = useState(false);
  const { assessments, loading, failed, refetch } = useClinicalAssessments();

  const isHistory = type === 'history';
  const one = OFFERED_ASSESSMENT_TYPES.find((id) => id === type);
  const name = (id: AssessmentType) => say(CHECKUPS[id].name);
  /** The level and the date, or only the date after an answer about self-harm. */
  const summary = (a: ClinicalAssessment, pattern: string) => [
    reportsSelfHarm(a.assessment_type, a.responses) ? null : getSeverityLabel(t, a.severity, a.assessment_type === 'who5'),
    format(new Date(a.created_at), pattern),
  ].filter(Boolean).join(' · ');
  const title = isHistory ? t('assessmentsPage.pastResults', 'Past results') : one ? name(one) : say('Your check-ups');
  usePageMeta({ title, description: t('assessmentsPage.metaDescription') });

  const guide = <p className="text-center text-[14px] text-muted-foreground">{say('A check-up is a guide, not a diagnosis.')}</p>;

  const content = (): ReactNode => {
    if (loading) return <div className="flex justify-center py-20"><BrandLoader className="h-8 w-8" /></div>;
    if (failed) return <LoadFailed className="mt-6" onRetry={refetch} />;

    if (isHistory) {
      const picked = assessments.find((a) => a.id === params.get('result'));
      if (picked) return <div className="mt-4 space-y-6"><CheckupResult result={picked} all={assessments} full heading="h1" />{guide}</div>;
      return (
        <>
          <h1 className={TITLE}>{title}</h1>
          {assessments.length === 0 ? (
            <div className="mt-7 space-y-4">
              <p className="text-[16px] text-muted-foreground">{say('Nothing here yet. Your results stay here after each check-up.')}</p>
              <Button asChild className="h-12 rounded-full px-6"><Link to="/assessment" replace>{say('Your check-ups')}</Link></Button>
            </div>
          ) : (
            <div className={`${LIST} mt-7`}>
              {assessments.map((a) => (
                <Link key={a.id} to={`/assessment/history?result=${a.id}`} className={ITEM}>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold text-foreground">{name(a.assessment_type)}</span>
                    <span className="mt-0.5 block text-[14px] text-muted-foreground">{summary(a, 'd MMMM yyyy')}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </>
      );
    }

    if (one) {
      const latest = assessments.find((a) => a.assessment_type === one);
      if (latest) {
        return (
          <div className="mt-4 space-y-6">
            <CheckupResult result={latest} all={assessments} full heading="h1">
              <Button className="h-12 w-full rounded-full" onClick={() => setAnswering(true)}>{say('Take it again')}</Button>
            </CheckupResult>
            {guide}
          </div>
        );
      }
      return (
        <>
          <h1 className={TITLE}>{title}</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-foreground/85">{say('A few questions about how you have been lately. It takes about {{minutes}} minutes.', { minutes: CHECKUPS[one].minutes })}</p>
          <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{t('assessmentsPage.privacyNote')}</p>
          <Button className="mb-6 mt-7 h-12 w-full rounded-full" onClick={() => setAnswering(true)}>{say('Start')}</Button>
          {guide}
        </>
      );
    }

    // Results from a check-up we no longer offer stay under past results.
    const newest = assessments.find((a) => OFFERED_ASSESSMENT_TYPES.includes(a.assessment_type));
    const others = OFFERED_ASSESSMENT_TYPES.filter((id) => id !== newest?.assessment_type);
    return (
      <>
        <h1 className={TITLE}>{title}</h1>
        {newest ? (
          <div className="mt-7">
            <CheckupResult result={newest} all={assessments}>
              <Button asChild className="h-12 w-full rounded-full"><Link to={`/assessment/${newest.assessment_type}`}>{say('See the full result')}</Link></Button>
            </CheckupResult>
          </div>
        ) : (
          <p className="mt-2 text-[16px] text-muted-foreground">{t('assessmentsPage.introPlain2', 'A few questions to see how you are doing.')}</p>
        )}
        <section aria-labelledby="checkups-other" className="mt-8">
          <h2 id="checkups-other" className={newest ? 'mb-2.5 text-[15px] text-muted-foreground' : 'sr-only'}>{say('Your other check-ups')}</h2>
          <div className={LIST}>
            {others.map((id) => {
              const last = assessments.find((a) => a.assessment_type === id);
              return (
                <Link key={id} to={`/assessment/${id}`} className={ITEM}>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold text-foreground">{name(id)}</span>
                    <span className="mt-0.5 block text-[14px] text-muted-foreground">
                      {last ? summary(last, 'd MMMM') : say('Not taken yet')}
                    </span>
                  </span>
                  {last ? <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <span className="shrink-0 text-[15px] font-semibold text-forest">{say('Start')}</span>}
                </Link>
              );
            })}
          </div>
        </section>
        <div className="mt-6 space-y-5 text-center">
          {assessments.length > 0 && (
            <Link to="/assessment/history" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-forest">{t('assessmentsPage.pastResults', 'Past results')}</Link>
          )}
          {guide}
        </div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <DesktopShell>
        <main className="px-5 py-5">
          <div>
            {/* Two levels in: wide-screen frames stretch a main's first level edge to edge. */}
            <div className="mx-auto w-full max-w-xl">
              {answering && one ? (
                <AssessmentQuestionnaire type={one} onCancel={() => setAnswering(false)} onComplete={() => { setAnswering(false); refetch(); window.scrollTo(0, 0); }} />
              ) : (
                <>
                  <SmartBackButton fallback={type ? '/assessment' : '/dashboard'} label="" ariaLabel={t('common:actions.back')} size="icon" className="-ml-2 h-11 w-11 rounded-full" />
                  {content()}
                </>
              )}
            </div>
          </div>
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
