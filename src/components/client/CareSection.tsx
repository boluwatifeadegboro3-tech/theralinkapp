import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * A light group heading for client care screens.
 *
 * My Therapist used to stack nine cards one after another with nothing
 * between them, so the page read as one long, overwhelming list. This groups
 * the same cards under a plain heading with a hairline rule: the reader sees
 * three or four chunks instead of an endless stack, and nothing about the
 * cards themselves changes.
 *
 * It is deliberately not a card — wrapping cards in another bordered box
 * would just double the chrome.
 */
export interface CareSectionProps {
  title: string;
  /** One short line explaining what the group is for. */
  description?: string;
  icon?: LucideIcon;
  /** Count or short status shown as a chip next to the title. */
  count?: number | string;
  className?: string;
  children: ReactNode;
}

export function CareSection({
  title,
  description,
  icon: Icon,
  count,
  className,
  children,
}: CareSectionProps) {
  return (
    <section className={cn('min-w-0', className)}>
      <div className="mb-3 flex items-center gap-2.5 border-b border-card-border pb-2">
        {Icon ? (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest"
          >
            <Icon className="h-3.5 w-3.5" />
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 font-display text-[17px] font-medium leading-snug tracking-tight text-foreground">
            <span className="min-w-0 break-words">{title}</span>
            {count !== undefined && count !== '' ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
                {count}
              </span>
            ) : null}
          </h2>
          {description ? (
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}
