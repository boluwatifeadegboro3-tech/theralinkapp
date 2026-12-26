import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useSay } from '@/i18n/plain';
import type { DailyPlan } from '@/config/dailyPlans';
import { dayAnswered, type PlanDayRow, type PlanOutline } from '@/lib/dailyPlan';
import { shownStep } from '@/lib/personalPlan';
import { mainButton, PlanActions, planHeading, planLabel, quietButton } from './PlanParts';

/** What each week is about, with the days already done inside the week they belong to. */
export function PlanWeeks({ plan, outline, rows, personal, fill }: {
  plan: DailyPlan; outline: PlanOutline | null; rows: PlanDayRow[]; personal: boolean; fill: (text: string) => string;
}) {
  const say = useSay();
  const begun = rows.some((r) => r.first_done_on);
  return (
    <div className="flex flex-1 flex-col">
      <h1 className={planHeading}>{say('Your four weeks')}</h1>
      {personal && <p className="mt-3 text-[16.5px] leading-relaxed text-muted-foreground">{say('Written from what you told us. It changes as you go.')}</p>}
      <ol className="mt-6">
        {plan.weeks.map((week, i) => {
          const done = rows.filter((r) => Math.ceil(r.day_number / 7) === i + 1 && (dayAnswered(r) || r.evening_note)).sort((a, b) => a.day_number - b.day_number);
          return (
            <li key={week.title} className="border-t border-card-border py-[18px]">
              <p className={planLabel}>{say('Week {{number}}', { number: i + 1 })}</p>
              <p className="mt-1 break-words font-display text-[21px] leading-snug text-foreground">{outline?.weeks?.[i] || fill(week.title)}</p>
              {done.length > 0 && (
                <details className="group mt-2">
                  <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 text-[15px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground [&::-webkit-details-marker]:hidden">
                    {say('What you did')}<ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <ul>
                    {done.map((r) => (
                      <li key={r.day_number}>
                        <Link to={`/plan/${plan.area}?day=${r.day_number}`} className="flex min-h-11 flex-col justify-center py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <span className="text-[14px] text-muted-foreground">{say('Day {{number}}', { number: r.day_number })}</span>
                          <span className="text-[16px] leading-snug text-foreground">{shownStep(r)?.title ?? fill(plan.days[r.day_number - 1].title)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </li>
          );
        })}
      </ol>
      <PlanActions>
        <Link to={`/plan/${plan.area}`} replace className={mainButton}>{begun ? say("Open today's step") : say('Start today')}</Link>
        <Link to={`/plan/${plan.area}?setup=1`} className={quietButton}>{say('Change something')}</Link>
      </PlanActions>
    </div>
  );
}
