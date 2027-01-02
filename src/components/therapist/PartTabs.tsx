import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

/** One part of a client's page split into a few named places, one shown at a time. */
export function PartTabs<T extends string>({ label, tabs, value, onChange }: { label: string; tabs: { id: NoInfer<T>; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-[26px] bg-muted p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={`min-h-11 min-w-0 break-words rounded-[22px] px-1.5 py-1.5 text-[13.5px] font-semibold leading-tight transition-colors [hyphens:auto] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[15.5px] ${value === tab.id ? 'bg-card text-forest shadow-sm dark:text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/** A named list in one box, a thin line between its rows. */
export function RowGroup({ title, level = 2, children }: { title: string; level?: 2 | 4; children: ReactNode }) {
  const id = useId();
  const Heading = level === 2 ? 'h2' : 'h4';
  return (
    <section aria-labelledby={id} className="space-y-2.5">
      <Heading id={id} className="px-1 font-sans text-[16px] font-semibold text-foreground">{title}</Heading>
      <ul className="divide-y divide-border overflow-hidden rounded-[22px] border border-card-border bg-card">{children}</ul>
    </section>
  );
}

/** One row that opens where it is. What shows while it is closed steps aside for the whole of it. */
export function OpenRow({ closed, open: inside, startOpen = false }: { /** The row's own words. */ closed: (open: boolean) => ReactNode; open: ReactNode; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  // Kept once opened, so closing a row never forgets what was done inside it.
  const [opened, setOpened] = useState(startOpen);
  const id = useId();
  return (
    <li>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { setOpen(!open); setOpened(true); }}
        className="flex w-full items-center gap-3.5 px-5 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6">
        <span className="min-w-0 flex-1">{closed(open)}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div id={id} hidden={!open} className="px-5 pb-5 sm:px-6">{opened && inside}</div>
    </li>
  );
}

export const rowTitle = 'block break-words font-display text-[20px] leading-snug text-foreground';
export const rowNote = 'mt-1 block break-words text-[15px] leading-relaxed text-muted-foreground';
