import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useDailyPlan } from '@/hooks/useDailyPlan';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { DAILY_PLANS } from '@/config/dailyPlans';
import { currentPlanDay } from '@/lib/dailyPlan';

/** "Work on it" on a Library topic: the topic's daily plan, to set up or carry on. */
export function DailyPlanOffer({ area }: { area: string }) {
  const say = useSay();
  const { read } = useReading();
  const plan = DAILY_PLANS[area];
  const { loading, failed, plan: mine, days } = useDailyPlan(area);
  if (!plan) return null;
  const started = !loading && !failed && !!mine;
  const dayNumber = started ? currentPlanDay(days, plan.days.length) : 1;
  return (
    <div className="mt-3 rounded-[22px] bg-forest p-5 text-background">
      <p className="font-display text-[21px] leading-snug">{read(plan.title)}</p>
      <p className="mt-1.5 text-[14px] leading-relaxed text-background/85">{read(plan.summary)}</p>
      <p className="mt-3 text-[12.5px] text-background/70">{say('{{number}} days', { number: plan.days.length })} · {say('5 to 15 minutes a day')} · {say('Shows on Home')}</p>
      <Link
        to={`/plan/${area}`}
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-background px-5 text-[14.5px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
      >
        {started ? say('Carry on: Day {{number}}', { number: dayNumber }) : say('Set up my plan')}
        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
      </Link>
    </div>
  );
}
