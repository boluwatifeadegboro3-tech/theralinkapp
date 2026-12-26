import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const ROW = 'flex min-h-[72px] w-full items-center gap-4 px-5 py-4 text-left tactile hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring';

export function HomeRowText({ title, hint }: { title: ReactNode; hint?: ReactNode }) {
  return (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-snug text-foreground">{title}</span>
        {hint && <span className="mt-0.5 block text-[14px] leading-snug text-muted-foreground">{hint}</span>}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </>
  );
}

/** One quiet row on Home: a name, one line under it, and an arrow. */
export function HomeRow({ to, title, hint }: { to: string; title: ReactNode; hint?: ReactNode }) {
  return <Link to={to} className={ROW}><HomeRowText title={title} hint={hint} /></Link>;
}

export { ROW as homeRowClass };
