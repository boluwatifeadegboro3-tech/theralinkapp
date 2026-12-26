import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadFailed } from '@/components/common/LoadFailed';
import { mainButton } from '@/components/plan/PlanParts';
import { useDailyPlan } from '@/hooks/useDailyPlan';
import { usePlanWords } from '@/hooks/usePlanWords';
import { useSay } from '@/i18n/plain';
import { DAILY_PLANS } from '@/config/dailyPlans';
import { currentPlanDay, dayAnswered, localDate, planFinished, stepIsCurrent, weekToReview } from '@/lib/dailyPlan';
import { hasOwnWords, shownStep, writtenStep } from '@/lib/personalPlan';

/**
 * The active 4-week plan, straight under Today's focus on Home, so anyone who
 * set one up sees it every day. Nothing shows until a plan is set up.
 */
export function DailyPlanCard() {
  const say = useSay();
  const { loading, failed, retry, plan: mine, days, writeStep } = useDailyPlan();
  const plan = mine?.status === 'active' ? DAILY_PLANS[mine.area] : undefined;
  const { fill, read, language } = usePlanWords(plan, mine?.answers);
  const date = localDate();
  const today = plan ? currentPlanDay(days, plan.days.length, date) : 1;
  const row = days.find((d) => d.day_number === today);
  const answered = dayAnswered(row);
  const ended = !!plan && planFinished(days, plan.days.length);
  const lookBack = !!mine && (ended || weekToReview(days, today, mine.outline) !== null);
  const current = stepIsCurrent(row, date, language);
  const wantStep = !loading && !!plan && !!mine && !lookBack && !answered && !row?.done_steps.length && hasOwnWords(mine.answers) && !current;
  const key = `${mine?.id}|${today}|${date}|${language}`;
  const [tried, setTried] = useState('');
  useEffect(() => {
    if (!plan || !wantStep || tried === key) return;
    let gone = false;
    void writeStep(plan, today, date, language).then(() => { if (!gone) setTried(key); });
    return () => { gone = true; };
  }, [plan, wantStep, tried, key, writeStep, today, date, language]);

  if (loading) return null;
  if (failed) return <LoadFailed onRetry={retry} message={say('Your daily plan could not be loaded.')} />;
  if (!mine || !plan) return null;

  const step = (current && shownStep(row)) || writtenStep(plan, today, fill);
  const writing = wantStep && tried !== key;
  const card = lookBack
    ? { label: say('This week'), title: ended ? say('Look back at your four weeks.') : say('Look back at your week, and choose what comes next.'), body: '', button: say('See what changed') }
    : answered
      ? { label: say('Done'), title: shownStep(row)?.title ?? step.title, body: say('Your next step opens tomorrow.'), button: say("Open today's step") }
      : writing
        ? { label: say('Today'), title: say("Writing today's step…"), body: '', button: say("Open today's step") }
        : { label: step.when || say('Today'), title: step.title, body: step.short, button: say("Open today's step") };
  return (
    <section aria-labelledby="plan-card">
      <h3 id="plan-card" className="font-display text-[22px] leading-tight text-foreground">{read(plan.title)}</h3>
      <div className="mt-4 rounded-[28px] bg-sage-pale px-6 py-6 md:px-8 md:py-7">
        <p className="text-[14.5px] font-semibold text-forest/80 dark:text-foreground/80">{card.label}</p>
        <p className="mt-2 break-words font-display text-[25px] leading-[1.2] tracking-tight text-forest dark:text-foreground">{card.title}</p>
        {card.body && <p className="mt-2 text-[15.5px] leading-relaxed text-forest dark:text-foreground/90">{card.body}</p>}
        <Link to={`/plan/${plan.area}`} className={`${mainButton} mt-5 md:max-w-md`}>{card.button}</Link>
      </div>
    </section>
  );
}
