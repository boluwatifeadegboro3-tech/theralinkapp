import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BrandLoader } from '@/components/BrandLoader';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { PageContainer } from '@/components/layout/PageContainer';
import { LoadFailed } from '@/components/common/LoadFailed';
import { PlanSetup } from '@/components/plan/PlanSetup';
import { PlanWeeks } from '@/components/plan/PlanWeeks';
import { PlanStepView } from '@/components/plan/PlanStepView';
import { NextCard, PlanHowItWent, useOutcomeWords } from '@/components/plan/PlanHowItWent';
import { PlanLookBack } from '@/components/plan/PlanLookBack';
import { mainButton, PlanActions, PlanNeedsHelp, PlanWaiting, quietButton } from '@/components/plan/PlanParts';
import { usePageMeta } from '@/hooks/usePageMeta';
import { forgetAskedSteps, useDailyPlan } from '@/hooks/useDailyPlan';
import { usePlanWords } from '@/hooks/usePlanWords';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';
import { DAILY_PLANS, type DailyPlan } from '@/config/dailyPlans';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { currentPlanDay, dayAfter, dayAnswered, localDate, planFinished, stepIsCurrent, weekToReview, type PlanAnswers } from '@/lib/dailyPlan';
import { askEasier, askReview, askWeeks, hasOwnWords, NEEDS_HELP, shownStep, weekFocus, writtenStep, type PlanOutcome } from '@/lib/personalPlan';

type Mine = ReturnType<typeof useDailyPlan>;

/** Today: the look back at the end of a week, the day's step, then how it went. */
function PlanToday({ plan, mine }: { plan: DailyPlan; mine: Mine & { plan: NonNullable<Mine['plan']> } }) {
  const say = useSay();
  const navigate = useNavigate();
  const { plan: saved, days, writeStep, saveDay, savePlan, answerDay } = mine;
  const { answers, outline } = saved;
  const { fill, language } = usePlanWords(plan, answers);
  const date = localDate();
  const total = plan.days.length;
  const today = currentPlanDay(days, total, date);
  const row = days.find((d) => d.day_number === today);
  const answered = dayAnswered(row);
  const ended = planFinished(days, total);
  const [askingHow, setAskingHow] = useState<PlanOutcome | true | null>(null);
  const [easing, setEasing] = useState(false);
  const [help, setHelp] = useState(false);
  const [lookingAtEnd, setLookingAtEnd] = useState(false);
  const week = ended && (lookingAtEnd || row?.first_done_on !== date) ? 4 : weekToReview(days, today, outline);
  const review = week ? outline?.reviews?.[week] ?? null : null;

  // Today's step, written for them the first time the day is opened.
  // Days begun on the older plan (ticks) keep the text they were begun with.
  const wantStep = !week && !answered && hasOwnWords(answers) && !(row?.done_steps.length) && !stepIsCurrent(row, date, language);
  const [stepTried, setStepTried] = useState('');
  const stepKey = `${today}|${date}|${language}`;
  useEffect(() => {
    if (!wantStep || stepTried === stepKey) return;
    let gone = false;
    void writeStep(plan, today, date, language).then((step) => {
      if (gone) return;
      if (step === NEEDS_HELP) setHelp(true);
      setStepTried(stepKey);
    });
    return () => { gone = true; };
  }, [wantStep, stepTried, stepKey, writeStep, plan, today, date, language]);

  // The look back, written once.
  const wantReview = !!week && !review && hasOwnWords(answers);
  const [reviewTried, setReviewTried] = useState<number | null>(null);
  useEffect(() => {
    if (!week || !wantReview || reviewTried === week) return;
    let gone = false;
    void askReview({ plan, answers, outline, rows: days, language, date, day: week * 7 }).then(async (r) => {
      if (gone) return;
      if (r && r !== NEEDS_HELP) await savePlan({ outline: { ...outline, reviews: { ...outline?.reviews, [week]: r } } });
      if (r === NEEDS_HELP) setHelp(true);
      if (!gone) setReviewTried(week);
    });
    return () => { gone = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- asked once per week, from what is stored when it opens
  }, [week, wantReview, reviewTried]);

  useBackOverride(help ? () => setHelp(false) : askingHow && !answered ? () => setAskingHow(null) : null);

  if (help) return <PlanNeedsHelp onCarryOn={() => setHelp(false)} />;

  if (week) {
    if (wantReview && reviewTried !== week) return <PlanWaiting>{say('Looking back with you…')}</PlanWaiting>;
    const last = week === 4;
    return (
      <PlanLookBack
        plan={plan} week={week} last={last} review={review} rows={days} fill={fill} finished={saved.status === 'finished'}
        focus={review?.next || (last ? '' : outline?.weeks?.[week] || fill(plan.weeks[week].title))}
        onChoose={async (focus, theirOwn) => {
          if (theirOwn && scanForCrisisLanguage(focus).flagged) { setHelp(true); return; }
          const weeks = plan.weeks.map((w, i) => (i === week ? focus : outline?.weeks?.[i] || fill(w.title)));
          const kept = review ?? { changed: '', helped: '', hard: '', next: '' };
          await savePlan({ outline: { weeks, reviews: { ...outline?.reviews, [week]: { ...kept, agreed: true } } } });
        }}
        onFinish={async () => { if (saved.status === 'finished' || await savePlan({ status: 'finished' })) navigate('/dashboard', { replace: true }); }}
      />
    );
  }

  if (wantStep && stepTried !== stepKey) return <PlanWaiting>{say("Writing today's step…")}</PlanWaiting>;

  const written = writtenStep(plan, today, fill);
  const own = row?.step && (answered || stepIsCurrent(row, date, language)) ? row.step : null;
  const step = (own && shownStep(row)) || written;

  if (askingHow || answered) {
    const nextDay = today + 1;
    const nextRow = days.find((d) => d.day_number === nextDay);
    const nextWeekFirst = today % 7 === 0 && today < total;
    const flagged = scanForCrisisLanguage(row?.evening_note).flagged;
    return (
      <PlanHowItWent
        key={today}
        initial={row?.outcome ?? (typeof askingHow === 'string' ? askingHow : null)}
        note={row?.evening_note ?? ''}
        question={own ? say('What happened?') : fill(plan.days[today - 1].evening)}
        answered={!!row?.outcome || (answered && !askingHow)}
        onSave={async (outcome, note) => {
          const ok = await answerDay(today, outcome, note);
          if (!ok) return false;
          if (scanForCrisisLanguage(note).flagged) { setHelp(true); return true; }
          // How today went decides tomorrow's step, so it is written now and is ready on Home.
          if (today < total && !nextWeekFirst) void writeStep(plan, nextDay, dayAfter(date), language, { again: true });
          return true;
        }}
        next={flagged ? (
          <NextCard label={say('Today')}>{say('What you wrote matters. Please tell a person today.')}</NextCard>
        ) : ended ? (
          <NextCard label={say('Next')}>{say('Look back at your four weeks.')}</NextCard>
        ) : nextWeekFirst ? (
          <NextCard label={say('Next, tomorrow')}>{say('Look back at your week, and choose what comes next.')}</NextCard>
        ) : (
          <NextCard label={say('Next, tomorrow')}>{nextRow?.step?.title ?? writtenStep(plan, nextDay, fill).title}</NextCard>
        )}
        finish={flagged
          ? <Link to="/get-help" className={mainButton}>{say('Get urgent human support')}</Link>
          : ended ? <button type="button" onClick={() => setLookingAtEnd(true)} className={mainButton}>{say('See what changed')}</button>
            : <button type="button" onClick={() => navigate('/dashboard')} className={mainButton}>{say('Done')}</button>}
      />
    );
  }

  const [y, m, d] = date.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).toLocaleDateString(language, { weekday: 'long' });
  const eased = !!row?.step?.eased;
  if (easing) return <PlanWaiting>{say("Writing today's step…")}</PlanWaiting>;

  const makeEasier = async () => {
    setEasing(true);
    const current = { ...step, ...(own ?? {}) };
    const smaller = own ? await askEasier({ plan, answers, outline, rows: days, language, date, day: today }, step) : null;
    if (smaller === NEEDS_HELP) { setEasing(false); setHelp(true); return; }
    await saveDay(today, {
      step: {
        ...current, date, language, eased: true,
        easier: smaller ?? {
          title: say('Do the first two minutes.'), why: say('On a hard day, small still counts. Stop whenever you like.'),
          said: '', short: '', when: '', lines: [step.lines[0]],
        },
      },
    });
    setEasing(false);
  };

  return (
    <PlanStepView
      key={eased ? 'eased' : 'step'}
      label={eased ? say('A smaller step for today') : say('Today, {{day}}', { day: weekday })}
      step={step}
      written={row?.step?.written ?? ''}
      onWrite={async (text) => {
        if (!row?.step) return true;
        const ok = await saveDay(today, { step: { ...row.step, written: text } }, { typed: true });
        if (ok && scanForCrisisLanguage(text).flagged) setHelp(true);
        return ok;
      }}
    >
      {(saveTyped) => (
        <PlanActions>
          <button type="button" onClick={async () => { if (await saveTyped()) setAskingHow(true); }} className={mainButton}>{say('I tried it')}</button>
          {eased
            ? <button type="button" onClick={async () => { if (await saveTyped()) setAskingHow('missed'); }} className={quietButton}>{say('Not today')}</button>
            : <button type="button" onClick={async () => { if (await saveTyped()) await makeEasier(); }} className={quietButton}>{say('Make it easier today')}</button>}
        </PlanActions>
      )}
    </PlanStepView>
  );
}

/** A day already done: the step, and what they said about it. */
function PlanPastDay({ plan, answers, day, row }: { plan: DailyPlan; answers: PlanAnswers; day: number; row: Mine['days'][number] | undefined }) {
  const say = useSay();
  const words = useOutcomeWords();
  const { fill } = usePlanWords(plan, answers);
  return (
    <PlanStepView label={say('Day {{number}}', { number: day })} step={shownStep(row) ?? writtenStep(plan, day, fill)} written={row?.step?.written ?? ''}>
      {() => (
        <>
          {(row?.outcome || row?.evening_note) && (
            <div className="mt-8 border-t border-card-border pt-5">
              <p className="text-[15px] font-semibold text-sage">{say('How did it go?')}</p>
              {row.outcome && <p className="mt-1.5 text-[16.5px] text-foreground">{words[row.outcome]}</p>}
              {row.evening_note && <p className="mt-2 whitespace-pre-wrap break-words font-display text-[20px] leading-[1.4] text-foreground">{row.evening_note}</p>}
            </div>
          )}
          <PlanActions><Link to={`/plan/${plan.area}`} replace className={quietButton}>{say('Back to today')}</Link></PlanActions>
        </>
      )}
    </PlanStepView>
  );
}

/** /plan/:area: tell us what happened, see the four weeks, then one step a day. */
export default function DailyPlanPage() {
  const { area = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const say = useSay();
  const plan = Object.prototype.hasOwnProperty.call(DAILY_PLANS, area) ? DAILY_PLANS[area] : undefined;
  const mine = useDailyPlan(area);
  const { loading, failed, retry, plan: saved, days, start } = mine;
  const { fill, read, language } = usePlanWords(plan, saved?.answers);
  usePageMeta({ title: plan ? read(plan.title) : say('Daily plan'), description: plan ? read(plan.summary) : '' });
  const today = plan ? currentPlanDay(days, plan.days.length) : 1;
  const wanted = Number(params.get('day'));
  const showWeeks = params.get('view') === 'weeks';

  /** Writes the four weeks and starts (or changes) the plan. */
  const make = async (config: DailyPlan, answers: PlanAnswers): Promise<boolean | 'help'> => {
    const written = await askWeeks({ plan: config, answers, outline: null, rows: days, language, date: localDate(), day: 1 });
    if (written === NEEDS_HELP) return 'help';
    // Weeks already gone keep the names they had.
    const thisWeek = Math.ceil(today / 7);
    const weeks = written && saved ? written.map((w, i) => (i + 1 < thisWeek ? weekFocus(config, saved.outline, i + 1) : w)) : written;
    if (!(await start(area, answers, { ...saved?.outline, ...(weeks ? { weeks } : {}) }))) return false;
    forgetAskedSteps();
    // A step nobody has used yet is written again from the new answers.
    const row = days.find((d) => d.day_number === today);
    if (row?.step && !dayAnswered(row) && !row.step.written) await mine.saveDay(today, { step: null });
    navigate(`/plan/${area}?view=weeks`, { replace: true });
    return true;
  };

  let screen: ReactNode;
  if (!plan) screen = <p className="text-muted-foreground">{say('This plan is not available.')}</p>;
  else if (loading) screen = <BrandLoader />;
  else if (failed) screen = <LoadFailed onRetry={retry} />;
  else if (!saved || params.get('setup') === '1') screen = <PlanSetup plan={plan} initial={saved?.answers ?? {}} onMake={(answers) => make(plan, answers)} />;
  else if (showWeeks) screen = <PlanWeeks plan={plan} outline={saved.outline} rows={days} personal={!!saved.outline?.weeks} fill={fill} />;
  else if (wanted >= 1 && wanted < today) screen = <PlanPastDay key={wanted} plan={plan} answers={saved.answers} day={wanted} row={days.find((d) => d.day_number === wanted)} />;
  else {
    screen = (
      <>
        {saved.status === 'paused' && (
          <button type="button" onClick={() => void start(area, saved.answers, saved.outline)} className={`${quietButton} mb-6 md:max-w-md`}>{say('Make this my plan on Home')}</button>
        )}
        <PlanToday key={today} plan={plan} mine={{ ...mine, plan: saved }} />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background pb-[var(--bottom-nav-height)] md:pb-0">
      <DesktopShell className="flex flex-1 flex-col">
        <header className="bg-background">
          <PageContainer as="div" size="narrow" insetFromShell className="flex h-14 items-center justify-between">
            <SmartBackButton label="" size="icon" ariaLabel={say('Back')} className="h-9 w-9 text-muted-foreground" />
            {plan && saved && !loading && !failed && !showWeeks && params.get('setup') !== '1' && (
              <Link to={`/plan/${area}?view=weeks`} className="ms-auto flex min-h-11 items-center text-[15px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">{say('Your four weeks')}</Link>
            )}
          </PageContainer>
        </header>
        <PageContainer as="main" size="narrow" insetFromShell className="flex min-h-[calc(100dvh-3.5rem-var(--bottom-nav-height))] flex-1 flex-col pb-8 pt-3 md:min-h-0">{screen}</PageContainer>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
