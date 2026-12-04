import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Shared visual kit for the therapist console.
 *
 * The console used to render every panel the same way: a bare uppercase
 * eyebrow above a white rounded box, so a therapist scanning the workspace
 * could not tell a heading from a label, or one section from the next. These
 * four parts give the console a consistent hierarchy — page header, section
 * with a real headed bar, segmented selector, and stat tile — so the same
 * information reads with weight and grouping without changing what any view
 * actually does.
 *
 * Colours come only from the project's semantic tokens (forest, sage,
 * sage-pale, cream-deep, muted, card-border), so dark mode and the clinical
 * theme keep working.
 */

/* ------------------------------------------------------------------ */
/* Page header                                                          */
/* ------------------------------------------------------------------ */

export interface ConsolePageHeaderProps {
  /** Short uppercase category line, e.g. "Today" or "Client work". */
  eyebrow?: string;
  title: string;
  /** One supporting sentence. Keep it plain English, not marketing. */
  description?: string;
  /** Primary/secondary actions, right-aligned on wide screens. */
  actions?: ReactNode;
  className?: string;
}

/**
 * The header for a console view. It sits inside the view (not the layout
 * chrome) so each destination can describe itself and offer its own action.
 */
export function ConsolePageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: ConsolePageHeaderProps) {
  return (
    <header
      className={cn(
        'mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-card-border pb-4',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {eyebrow ? (
          <p className="eyebrow mb-1.5 text-sage">{eyebrow}</p>
        ) : null}
        <h2 className="font-display text-[26px] font-medium leading-tight tracking-tight text-foreground sm:text-[30px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

export interface ConsoleSectionProps {
  title: string;
  /** Small line under the title, e.g. "Newest first". */
  description?: string;
  /** Icon shown in the chip at the left of the headed bar. */
  icon?: LucideIcon;
  /** Count or short status shown as a chip next to the title. */
  count?: number | string;
  /** Colour of the count chip. `alert` marks something needing attention. */
  countTone?: 'neutral' | 'alert' | 'positive';
  /** Action at the right of the headed bar (button or link). */
  action?: ReactNode;
  /** Removes the card's own padding for content that supplies its own. */
  flush?: boolean;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

const COUNT_TONE_CLASSES: Record<NonNullable<ConsoleSectionProps['countTone']>, string> = {
  neutral: 'bg-muted text-muted-foreground',
  alert: 'bg-rust/12 text-rust',
  positive: 'bg-sage-pale text-forest',
};

/**
 * A panel with a headed bar. The headed bar is what the console was missing:
 * every group of content now announces itself with an icon chip, a title and
 * an optional count, so a therapist can find the section they want without
 * reading the body first.
 */
export function ConsoleSection({
  title,
  description,
  icon: Icon,
  count,
  countTone = 'neutral',
  action,
  flush = false,
  className,
  bodyClassName,
  children,
}: ConsoleSectionProps) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border border-card-border bg-card shadow-soft',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-card-border bg-cream/40 px-4 py-3 sm:px-5">
        {Icon ? (
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest"
          >
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="flex flex-wrap items-center gap-2 font-display text-[15px] font-medium leading-snug tracking-tight text-foreground">
            <span className="min-w-0 break-words">{title}</span>
            {count !== undefined && count !== '' ? (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums',
                  COUNT_TONE_CLASSES[countTone],
                )}
              >
                {count}
              </span>
            ) : null}
          </h3>
          {description ? (
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
      <div className={cn(flush ? '' : 'p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented selector                                                   */
/* ------------------------------------------------------------------ */

export interface ConsoleSegmentedOption<T extends string> {
  value: T;
  label: string;
  /** Optional count chip inside the option. */
  count?: number;
}

export interface ConsoleSegmentedProps<T extends string> {
  options: ConsoleSegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessible name for the group of options. */
  ariaLabel: string;
  className?: string;
}

/**
 * A segmented control that reads as a control: a recessed track with a
 * raised active pill. Used in place of plain text rows of filter labels,
 * which looked like body copy rather than something to press.
 */
export function ConsoleSegmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: ConsoleSegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'flex w-full flex-wrap gap-1 rounded-xl border border-card-border bg-muted/60 p-1',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'tap inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
              active
                ? 'bg-card text-forest shadow-soft'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <span className="min-w-0 truncate">{option.label}</span>
            {option.count !== undefined ? (
              <span
                className={cn(
                  'rounded-full px-1.5 text-[10px] tabular-nums',
                  active ? 'bg-sage-pale text-forest' : 'bg-card text-muted-foreground',
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat tile                                                            */
/* ------------------------------------------------------------------ */

export interface ConsoleStatTileProps {
  label: string;
  value: string | number;
  /** Supporting line under the value, e.g. "2 more than last week". */
  hint?: string;
  icon?: LucideIcon;
  /** Marks the tile as needing attention without relying on colour alone. */
  tone?: 'neutral' | 'alert' | 'positive';
  className?: string;
}

const STAT_TONE_CLASSES: Record<NonNullable<ConsoleStatTileProps['tone']>, string> = {
  neutral: 'text-foreground',
  alert: 'text-rust',
  positive: 'text-forest',
};

/**
 * A single number with its label. Used instead of loose rows of text so
 * practice metrics read as figures rather than notes.
 */
export function ConsoleStatTile({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
  className,
}: ConsoleStatTileProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-card-border bg-card p-4 shadow-soft',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {Icon ? (
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-lg bg-sage-pale text-forest">
            <Icon className="h-3.5 w-3.5" />
          </span>
        ) : null}
        <p className="min-w-0 truncate text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
      </div>
      <p className={cn('mt-2 font-display text-2xl font-medium leading-none tabular-nums', STAT_TONE_CLASSES[tone])}>
        {value}
      </p>
      {hint ? <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Row                                                                  */
/* ------------------------------------------------------------------ */

export interface ConsoleRowProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
}

/**
 * A list row inside a section: consistent padding, hairline separation and
 * a hover state, so lists stop looking like unformatted paragraphs.
 */
export function ConsoleRow({ className, children, ...rest }: ConsoleRowProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3 border-b border-card-border px-4 py-3 last:border-b-0 hover:bg-cream/50 sm:px-5',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
