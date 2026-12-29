import { useState } from 'react';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { Input } from '@/components/ui/input';
import { useSay } from '@/i18n/plain';
import type { DailyPlan } from '@/config/dailyPlans';
import type { PlanDayRow } from '@/lib/dailyPlan';
import { shownStep, type WeekReview } from '@/lib/personalPlan';
import { mainButton, PlanActions, planHeading, planInput, planLabel, quietButton } from './PlanParts';

/** The end of a week (or of the plan): what changed, and what next week should be about. */
export function PlanLookBack({ plan, week, last, review, rows, focus, fill, finished, onChoose, onFinish }: {
  plan: DailyPlan; week: number;
  /** True at the end of the whole plan. */
  last: boolean;
  review: WeekReview | null; rows: PlanDayRow[];
  /** What next week is about unless they choose otherwise. */
  focus: string; fill: (text: string) => string;
  /** The plan was already put away. */
  finished: boolean;
  onChoose: (focus: string, theirOwn: boolean) => Promise<unknown>; onFinish: () => Promise<unknown>;
}) {
  const say = useSay();
  const [own, setOwn] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const mine = rows.filter((r) => last || Math.ceil(r.day_number / 7) === week).sort((a, b) => a.day_number - b.day_number);
  const title = (r: PlanDayRow) => shownStep(r)?.title ?? fill(plan.days[r.day_number - 1].title);
  const steps = (outcome: string) => mine.filter((r) => r.outcome === outcome).slice(-3).map(title);
  // Without a written look back, their own answers are the look back.
  const parts: [string, string[]][] = review
    ? [[say('What changed'), [review.changed]], [say('What helped you'), [review.helped]], [say('Still hard'), [review.hard]]]
    : [[say('Easier than I feared'), steps('easier')], [say('Still hard'), steps('harder')], [say('What you wrote'), mine.filter((r) => r.evening_note).slice(-2).map((r) => r.evening_note ?? '')]];
  const shown = parts.map(([label, texts]) => [label, texts.filter(Boolean)] as const).filter(([, texts]) => texts.length > 0);
  const heading = last ? say('Your four weeks') : week === 1 ? say('Your first week') : say('Week {{number}}', { number: week });
  const run = async (work: () => Promise<unknown>) => { setBusy(true); await work(); setBusy(false); };
  return (
    <form className="flex flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); if (own?.trim()) void run(() => onChoose(own.trim(), true)); }}>
      <h1 className={planHeading}>{heading}</h1>
      <dl className="mt-6 space-y-6">
        {shown.map(([label, texts]) => (
          <div key={label}>
            <dt className={planLabel}>{label}</dt>
            {texts.map((text, i) => <dd key={i} className="mt-1.5 break-words font-display text-[21px] leading-[1.35] text-foreground">{text}</dd>)}
          </div>
        ))}
        {shown.length === 0 && <div><dt className="sr-only">{heading}</dt><dd className="text-[16.5px] leading-relaxed text-foreground">{say('This week was hard to get to. That happens, and nothing is lost.')}</dd></div>}
      </dl>
      {last ? (
        <>
          <p className="mt-7 border-t border-card-border pt-5 text-[17px] leading-relaxed text-foreground">
            {review?.next ? <><strong className="font-semibold">{say('Keep going with: {{focus}}', { focus: review.next })}</strong> </> : null}{say('Everything you wrote stays in your plan.')}
          </p>
          <PlanActions>
            <button type="button" disabled={busy} onClick={() => void run(onFinish)} className={mainButton}>{finished ? say('Back to Home') : say('Finish my plan')}</button>
            <Link to="/library" className={quietButton}>{say('Choose another plan')}</Link>
          </PlanActions>
        </>
      ) : own === null ? (
        <>
          <p className="mt-7 border-t border-card-border pt-5 text-[17px] leading-relaxed text-foreground">
            <strong className="font-semibold">{say('Next week: {{focus}}', { focus })}</strong><br />{say('Is that right for you?')}
          </p>
          <PlanActions>
            <button type="button" disabled={busy} onClick={() => void run(() => onChoose(focus, false))} className={mainButton}>{say('Yes, start week {{number}}', { number: week + 1 })}</button>
            <button type="button" disabled={busy} onClick={() => setOwn('')} className={quietButton}>{say('Something else matters more')}</button>
          </PlanActions>
        </>
      ) : (
        <>
          <label htmlFor="plan-own" className="mt-7 block border-t border-card-border pt-5 text-[17px] font-semibold leading-relaxed text-foreground">{say('What should next week be about?')}</label>
          <Input id="plan-own" value={own} maxLength={90} onChange={(e) => setOwn(e.target.value)} className={`${planInput} mt-3`} />
          <PlanActions>
            <button type="submit" disabled={busy || !own.trim()} className={mainButton}>{say('Next')}</button>
            <button type="button" disabled={busy} onClick={() => setOwn(null)} className={quietButton}>{say('Back')}</button>
          </PlanActions>
        </>
      )}
    </form>
  );
}
