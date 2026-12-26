import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLoader } from '@/components/BrandLoader';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';

const base = 'flex min-h-[54px] w-full items-center justify-center rounded-full px-5 py-2.5 text-center text-[16px] font-semibold leading-tight tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60';
export const mainButton = cn(base, 'bg-forest text-background');
export const quietButton = cn(base, 'border border-card-border bg-transparent text-forest hover:bg-card dark:text-foreground');
export const planHeading = 'break-words font-display text-[30px] leading-[1.14] tracking-tight text-foreground text-balance outline-none md:text-[36px]';
export const planLabel = 'text-[15px] font-semibold text-sage';
export const planInput = 'h-auto min-h-[54px] rounded-[18px] px-4 py-3.5 text-[16px] not-italic';

/** The buttons, at the foot of a phone screen and straight under the text on a computer. */
export function PlanActions({ children }: { children: ReactNode }) {
  return <div className="mt-auto grid gap-2.5 pt-10 md:mt-0 md:max-w-md">{children}</div>;
}

export function PlanWaiting({ children }: { children: string }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
      <BrandLoader size="lg" className="text-primary" />
      <p className="text-[16px] text-muted-foreground">{children}</p>
    </div>
  );
}

/** Shown in place of a step when what someone wrote needs a person, not a plan. */
export function PlanNeedsHelp({ onCarryOn }: { onCarryOn: () => void }) {
  const say = useSay();
  return (
    <section aria-labelledby="plan-help" className="flex flex-1 flex-col">
      <h1 id="plan-help" className={planHeading}>{say('Please talk to a person first.')}</h1>
      <p className="mt-4 text-[16.5px] leading-relaxed text-muted-foreground">{say('What you wrote sounds like more than a plan can hold. If you might not be safe, get help from a person now. You do not have to go through this alone.')}</p>
      <PlanActions>
        <Link to="/get-help" className={mainButton}>{say('Get urgent human support')}</Link>
        <button type="button" onClick={onCarryOn} className={quietButton}>{say('I am safe. Go back to my plan')}</button>
      </PlanActions>
    </section>
  );
}
