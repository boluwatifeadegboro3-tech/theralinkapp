import type { ReactNode } from 'react';

interface Action { label: string; onClick: () => void; ariaLabel?: string }

interface Props {
  /** Small line above the title, such as "Now, 2 min". */
  eyebrow?: string | null;
  title: string;
  body?: string | null;
  /** The main white button. */
  primary?: Action | null;
  /** A second button of the same size, beside the first (It helped / Not really). */
  secondary?: Action | null;
  /** A quiet text button underneath. */
  quiet?: Action | null;
  disabled?: boolean;
  /** Steps finished and steps in all, shown as dots (or in words when there are many). */
  progress?: { done: number; total: number; label: string } | null;
  children?: ReactNode;
}

const button = 'flex min-h-[52px] items-center justify-center rounded-full px-4 py-2 text-center text-[15.5px] font-semibold leading-tight tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest disabled:opacity-60';

/** Today's focus on Home: one thing at a time, never the whole list. */
export function FocusTodayCard({ eyebrow, title, body, primary, secondary, quiet, disabled, progress, children }: Props) {
  return (
    <div className="on-photo rounded-[28px] bg-forest px-6 py-6 text-forest-foreground md:px-8 md:py-8">
      {(eyebrow || (progress && progress.total > 1)) && (
        <div className="flex min-h-5 items-center justify-between gap-3 text-[14.5px] text-forest-foreground/80">
          <p>{eyebrow}</p>
          {progress && progress.total > 1 && (progress.total <= 6 ? (
            <span role="img" aria-label={progress.label} className="flex shrink-0 gap-1.5">
              {Array.from({ length: progress.total }, (_, i) => (
                <span key={i} className={`h-2 w-2 rounded-full transition-colors duration-500 ${i < progress.done ? 'bg-white' : 'bg-white/30'}`} />
              ))}
            </span>
          ) : <span className="shrink-0">{progress.label}</span>)}
        </div>
      )}
      {/* Read out when the card moves from a step to its question, and on to the next step. */}
      <div aria-live="polite">
        <h4 className={`${eyebrow ? 'mt-2 ' : ''}break-words font-display text-[27px] leading-[1.18] tracking-tight md:text-[32px]`}>{title}</h4>
        {body && <p className="mt-2.5 max-w-2xl text-[16px] leading-relaxed text-forest-foreground/90">{body}</p>}
      </div>
      {children}
      {primary && (
        <div className={`mt-6 grid gap-2.5 md:max-w-md ${secondary ? 'grid-cols-2' : ''}`}>
          <button type="button" disabled={disabled} onClick={primary.onClick} aria-label={primary.ariaLabel} className={`${button} bg-white text-forest hover:bg-white/90`}>{primary.label}</button>
          {secondary && <button type="button" disabled={disabled} onClick={secondary.onClick} className={`${button} bg-white/15 text-white hover:bg-white/25`}>{secondary.label}</button>}
        </div>
      )}
      {quiet && (
        <button type="button" disabled={disabled} onClick={quiet.onClick} aria-label={quiet.ariaLabel} className="-mb-3 mt-2 flex min-h-11 w-full items-center justify-center text-[14.5px] font-semibold text-forest-foreground/90 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60 md:max-w-md">{quiet.label}</button>
      )}
    </div>
  );
}
