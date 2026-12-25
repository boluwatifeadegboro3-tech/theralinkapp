import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useDailyPlan } from '@/hooks/useDailyPlan';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { DAILY_PLANS } from '@/config/dailyPlans';
import { currentPlanDay, fillPlanText, hourLabel, PLAN_STEPS } from '@/lib/dailyPlan';
import { useTranslation } from 'react-i18next';

/**
 * The active daily plan, straight under Today's focus on Home, so anyone who
 * set one up sees it every day. Nothing shows until a plan is set up.
 */
export function DailyPlanCard() {
  const say = useSay();
  const { read } = useReading();
  const { i18n } = useTranslation();
  const { loading, failed, retry, plan: mine, days } = useDailyPlan();
  if (loading) return null;
  if (failed) return <LoadFailed onRetry={retry} message={say('Your daily plan could not be loaded.')} />;
  const plan = mine?.status === 'active' ? DAILY_PLANS[mine.area] : undefined;
  if (!mine || !plan) return null;
  const dayNumber = currentPlanDay(days, plan.days.length);
  const day = plan.days[dayNumber - 1];
  const doneCount = days.find((d) => d.day_number === dayNumber)?.done_steps.length ?? 0;
  const title = fillPlanText(read(day.title), day.title, mine.answers, { situation: read(plan.defaults.situation), goal: read(plan.defaults.goal) }, hourLabel(mine.answers.time, i18n.language));
  return (
    <Link
      to={`/plan/${plan.area}`}
      className="flex items-center gap-4 rounded-[22px] bg-forest px-5 py-4 text-background tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-background/70">{read(plan.title)}</span>
        <span className="mt-1 block font-display text-[19px] leading-snug">{say('Day {{number}}', { number: dayNumber })} · {title}</span>
        <span className="mt-2 flex items-center gap-2 text-[13px] text-background/80">
          <span className="flex gap-1" aria-hidden="true">
            {PLAN_STEPS.map((_, i) => <span key={i} className={i < doneCount ? 'h-2 w-2 rounded-full bg-background' : 'h-2 w-2 rounded-full bg-background/30'} />)}
          </span>
          {doneCount >= PLAN_STEPS.length ? say('Done for today. The next day opens tomorrow.') : say('{{done}} of {{total}} done today', { done: doneCount, total: PLAN_STEPS.length })}
        </span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-background/80" aria-hidden="true" />
    </Link>
  );
}
