import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** One white card of rows, the only list style in the admin console. */
export function AdminList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-border/60 overflow-hidden rounded-[22px] border border-card-border bg-card">
      {children}
    </ul>
  );
}

interface AdminRowProps {
  title: string;
  sub?: string;
  /** Shown on the right: a count, a value or a short action. */
  value?: ReactNode;
  lead?: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  expanded?: boolean;
}

export function AdminRow({ title, sub, value, lead, onClick, danger, expanded }: AdminRowProps) {
  const inside = (
    <>
      {lead}
      <span className="min-w-0 flex-1">
        <span className={cn('block text-[16px] font-semibold leading-snug', danger ? 'text-destructive' : 'text-foreground')}>{title}</span>
        {sub && <span className="mt-0.5 block break-words text-[14px] text-muted-foreground">{sub}</span>}
      </span>
      {value !== undefined
        ? <span className="max-w-[40%] shrink-0 text-end text-[15px] font-semibold tabular-nums text-forest dark:text-foreground">{value}</span>
        : onClick && !danger && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
    </>
  );
  const box = 'flex min-h-[60px] w-full items-center gap-4 px-5 py-3 text-left';
  return (
    <li>
      {onClick
        ? <button type="button" aria-expanded={expanded} onClick={onClick} className={`${box} hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`}>{inside}</button>
        : <div className={box}>{inside}</div>}
    </li>
  );
}

export const adminLabel = 'mb-3 px-1 font-sans text-[15px] font-normal text-muted-foreground';
