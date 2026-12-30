import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The shared look of screens that show one step at a time: exercises, practices, the crisis plan. */
const base = 'flex min-h-[54px] w-full items-center justify-center rounded-full px-5 py-2.5 text-center text-[16px] font-semibold leading-tight tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60';
export const mainButton = cn(base, 'bg-forest text-background');
export const quietButton = cn(base, 'border border-card-border bg-transparent text-forest hover:bg-card dark:text-foreground');
export const stepHeading = 'break-words font-display text-[30px] leading-[1.14] tracking-tight text-foreground text-balance outline-none md:text-[36px]';
export const stepLabel = 'text-[15px] font-semibold text-sage';
export const stepInput = 'h-auto min-h-[54px] rounded-[18px] px-4 py-3.5 text-[16px] not-italic';

/** The buttons, at the foot of a phone screen and straight under the text on a computer. */
export function StepActions({ children }: { children: ReactNode }) {
  return <div className="mt-auto grid gap-2.5 pt-10 md:mt-0 md:max-w-md">{children}</div>;
}

/** What comes next, on green, once something is finished. */
export function NextCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" className="on-photo mt-6 rounded-[24px] bg-forest px-6 py-5 text-forest-foreground">
      <p className="text-[14.5px] text-forest-foreground/80">{label}</p>
      <p className="mt-1.5 break-words font-display text-[21px] leading-[1.3]">{children}</p>
    </div>
  );
}
