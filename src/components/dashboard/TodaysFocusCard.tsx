import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { Skeleton } from '@/components/ui/skeleton';
import { useSay } from '@/i18n/plain';
import valley from '@/assets/home-valley.webp';
import type { FocusRecommendation } from '@/hooks/useFocusActionPlan';

const MAIN = 'flex min-h-[54px] w-full items-center justify-center rounded-full bg-white px-6 text-[16px] font-semibold text-forest transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black';
const QUIET = 'min-h-11 w-full text-[14.5px] font-semibold text-white/95 hover:underline disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-full';

export interface TodaysFocusCardProps {
  /** Every step of the day, in the order it is meant to be done. */
  steps: FocusRecommendation[];
  loading: boolean;
  generating: boolean;
  resting: boolean;
  /** Something heavy was shared: no counting, and human help comes first. */
  safetyMode?: boolean;
  onOpen: (step: FocusRecommendation) => void;
  onDone: (step: FocusRecommendation) => void;
  onHelped: (step: FocusRecommendation, helped: boolean) => void;
  onMore: (tryDifferent: boolean) => void;
  onRest: (resting: boolean) => void;
}

function PhotoCard({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-[360px] flex-col overflow-hidden rounded-[28px] p-6 text-white md:min-h-[400px] md:p-8">
      <img src={valley} alt="" width={1200} height={900} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,28,21,.45),rgba(9,28,21,.2)_32%,rgba(9,28,21,.9))]" />
      {children}
    </div>
  );
}

/** A step that opens somewhere useful; steps done in real life only have Done. */
const opens = (r: FocusRecommendation) => !!r.route && !r.route.startsWith('/focus/action/');

/** Today's focus on Home: one step at a time, on one photo. The full list lives on /focus/steps. */
export function TodaysFocusCard({ steps, loading, generating, resting, safetyMode = false, onOpen, onDone, onHelped, onMore, onRest }: TodaysFocusCardProps) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const navigate = useNavigate();
  const [justDone, setJustDone] = useState<FocusRecommendation | null>(null);
  const [tryDifferent, setTryDifferent] = useState(false);

  const open = steps.filter((r) => r.status !== 'completed');
  const done = steps.length - open.length;
  const [step, next] = open;

  if (!steps.length) {
    if (loading || generating) return <Skeleton className="h-[360px] w-full rounded-[28px] md:h-[400px]" aria-hidden="true" />;
    return (
      <PhotoCard>
        <div className="mt-auto">
          <h2 className="font-display text-[29px] leading-[1.15] md:text-[34px]">{say("Today's steps are not ready yet.")}</h2>
          <button type="button" className={`${MAIN} mt-5`} onClick={() => onMore(false)}>{say('Try again')}</button>
        </div>
      </PhotoCard>
    );
  }

  const finish = (r: FocusRecommendation) => { onDone(r); setJustDone(r); };
  const answer = (helped: boolean) => {
    if (justDone) onHelped(justDone, helped);
    if (!helped) setTryDifferent(true);
    setJustDone(null);
  };

  return (
    <section aria-labelledby="focus-step-heading">
      {safetyMode && (
        <p className="mb-4 text-[15px] leading-relaxed text-foreground">
          {t('todaysFocus.path.safetyMessage')}{' '}
          <Link to="/get-help" className="font-semibold text-destructive underline underline-offset-4">{t('dashboardPage.dangerLink', 'Get help now')}</Link>
        </p>
      )}
      <PhotoCard>
        {!safetyMode && (
          <div role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label={t('todaysFocus.path.progressLabel')} className="flex gap-1.5">
            {steps.length <= 8
              ? steps.map((r, i) => <span key={r.id} className={`h-1 flex-1 rounded-full ${i < done ? 'bg-white' : 'bg-white/35'}`} />)
              : <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/35"><span className="block h-full rounded-full bg-white" style={{ width: `${(done / steps.length) * 100}%` }} /></span>}
          </div>
        )}
        <p className="mt-3 flex items-center gap-2 text-[14px] text-white/95">
          {step && !safetyMode ? say("Today's focus · step {{n}} of {{total}}", { n: done + 1, total: steps.length }) : t('todaysFocus.path.titleShort', "Today's focus")}
          {generating && <BrandLoader className="h-4 w-4" />}
        </p>
        <div className="mt-auto pt-24">
          {step ? (
            <>
              <h2 id="focus-step-heading" className="line-clamp-4 break-words font-display text-[29px] leading-[1.15] tracking-tight md:text-[36px]">{step.title}</h2>
              {step.body && <p className="mt-2.5 line-clamp-2 max-w-xl text-[15px] leading-snug text-white/95">{step.body}</p>}
              <div className="mt-5 md:max-w-sm">
                {opens(step) ? (
                  <>
                    <button type="button" className={MAIN} onClick={() => onOpen(step)}>{t('todaysFocus.path.start', 'Start')}</button>
                    <button type="button" className={`${QUIET} mt-1`} onClick={() => finish(step)}>{t('todaysFocus.path.markDoneShort', 'Mark done')}</button>
                  </>
                ) : (
                  <button type="button" className={MAIN} onClick={() => finish(step)}>{say('I did this')}</button>
                )}
              </div>
            </>
          ) : resting ? (
            <>
              <h2 id="focus-step-heading" className="font-display text-[29px] leading-[1.15] md:text-[36px]">{say('See you tomorrow.')}</h2>
              <div className="mt-4 md:max-w-sm"><button type="button" className={MAIN} onClick={() => onRest(false)}>{t('todaysFocus.path.changeMind', 'Changed your mind? Shape more steps')}</button></div>
            </>
          ) : (
            <>
              <h2 id="focus-step-heading" className="font-display text-[29px] leading-[1.15] md:text-[36px]">{say("That's today done.")}</h2>
              <p className="mt-2.5 text-[15px] text-white/95">{say('Rest now, or carry on a little longer.')}</p>
              <div className="mt-5 md:max-w-sm">
                <button type="button" className={MAIN} onClick={() => onRest(true)}>{say('Rest until tomorrow')}</button>
                <button type="button" disabled={generating} className={`${QUIET} mt-1`} onClick={() => onMore(tryDifferent)}>
                  {generating ? t('todaysFocus.path.shapingNewSteps') : tryDifferent ? say('Try different steps') : say('More steps')}
                </button>
              </div>
            </>
          )}
        </div>
      </PhotoCard>
      {justDone ? (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 text-[14px]">
          <span className="text-foreground">{t('stepCheck.question', 'Did "{{title}}" help?', { title: justDone.title })}</span>
          <span className="flex gap-4">
            <button type="button" onClick={() => answer(true)} className="min-h-11 font-semibold text-primary hover:underline">{t('stepCheck.yesShort', 'Yes')}</button>
            <button type="button" onClick={() => answer(false)} className="min-h-11 font-semibold text-primary hover:underline">{t('stepCheck.no', 'Not really')}</button>
          </span>
        </div>
      ) : (
        <button type="button" onClick={() => navigate('/focus/steps')} className="mx-auto mt-2 block min-h-11 max-w-full truncate px-3 text-[14px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full">
          {next ? say('Next: {{title}}', { title: next.title }) : say("See all of today's steps")}
        </button>
      )}
    </section>
  );
}
