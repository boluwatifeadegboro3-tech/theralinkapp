import type { ReactNode, Ref } from 'react';
import { PART_PHOTO, type ClientSection } from './ClientTiles';

/** The top of one part of a client's page: whose it is, and which part, on that part's own photo. */
export function PartPhoto({ part, name, title, headingRef, second = false, children }: { part: ClientSection; name: string; title: string; headingRef?: Ref<HTMLHeadingElement>; /** The page already has its main heading. */ second?: boolean; children?: ReactNode }) {
  const Heading = second ? 'h2' : 'h1';
  return (
    <div className="on-photo relative isolate -mx-5 overflow-hidden text-white md:mx-0 md:rounded-[28px]">
      <img src={PART_PHOTO[part]} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.35),rgba(18,38,31,.9))]" />
      <div className="flex min-h-[168px] flex-wrap items-end justify-between gap-4 px-5 pb-6 pt-14 md:min-h-[200px] md:px-8">
        <div className="min-w-0">
          <p className="break-words text-[16px] text-white">{name}</p>
          <Heading ref={headingRef} tabIndex={-1} className="font-display text-[34px] font-normal leading-tight text-white outline-none">{title}</Heading>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The three things a therapist does most, one tap from the person. */
export function ClientActions({ actions }: { actions: { title: string; detail: string; onClick: () => void; disabled?: boolean }[] }) {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:gap-3">
      {actions.map((a) => (
        <li key={a.title}>
          <button type="button" onClick={a.onClick} disabled={a.disabled}
            className="h-full min-h-[64px] w-full rounded-[20px] border-[1.5px] border-forest bg-card px-2 py-3 text-center [hyphens:auto] sm:px-5 sm:py-3.5 sm:text-left transition-colors hover:bg-sage-pale/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 dark:border-border">
            <span className="block text-[15px] font-semibold leading-snug sm:text-[17px] text-forest dark:text-foreground">{a.title}</span>{' '}
            <span className="mt-0.5 hidden text-[14.5px] sm:block text-muted-foreground">{a.detail}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
