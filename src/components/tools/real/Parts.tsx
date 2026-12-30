import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useShellBackBar } from '@/components/layout/shellContext';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';
import { stepHeading } from '@/components/layout/StepParts';

/** A screen of its own inside an exercise: Back, where you are, then one thing. */
export function StepScreen({ onBack, at, of, title, children }: { onBack: () => void; at?: number; of?: number; title?: string; children: ReactNode }) {
  const say = useSay();
  const inShell = useShellBackBar();
  useBackOverride(onBack);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [title, at]);
  // The photo header is hidden on these screens, so this is the page's heading.
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-6.5rem-var(--bottom-nav-height))] w-full max-w-2xl flex-col md:min-h-0">
      <div className="flex min-h-11 items-center gap-3">
        <button type="button" onClick={onBack} aria-label={say('Back')} className={cn('-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', inShell && 'md:hidden')}>
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
        </button>
        {of !== undefined && at !== undefined && of > 1 && (
          <div role="progressbar" aria-label={say('Step {{index}} of {{number}}', { index: at + 1, number: of })} aria-valuemin={1} aria-valuemax={of} aria-valuenow={at + 1} className="flex flex-1 gap-1.5">
            {Array.from({ length: of }, (_, i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= at ? 'bg-forest' : 'bg-border')} />)}
          </div>
        )}
      </div>
      {title && <h1 ref={heading} tabIndex={-1} style={{ outline: 'none', boxShadow: 'none' }} className={cn(stepHeading, 'mt-4')}>{title}</h1>}
      {children}
    </div>
  );
}

/** Labels with what goes under them, divided by thin lines. */
export function Lines({ rows }: { rows: { label: string; text: string }[] }) {
  return (
    <dl className="mt-5 divide-y divide-card-border">
      {rows.map((r, i) => (
        <div key={i} className="py-3.5 first:pt-0">
          <dt className="text-[14.5px] text-muted-foreground">{r.label}</dt>
          <dd className="mt-1 whitespace-pre-line break-words text-[17px] leading-[1.45] text-foreground">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

const chip = 'min-h-[46px] cursor-pointer rounded-full border px-4 py-2 text-left text-[15.5px] leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
export const chipClass = (on: boolean) => cn(chip, on ? 'border-forest bg-forest text-background' : 'border-card-border bg-card text-foreground hover:bg-muted');
