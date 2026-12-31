import type { ReactNode } from 'react';

/** A heading, its main sentence and smaller ones. Nothing to say means nothing shown. */
export function ReportPart({ title, lines, children }: { title: string; lines: (string | null | false)[]; children?: ReactNode }) {
  const [main, ...rest] = lines.filter((l): l is string => !!l);
  if (!main) return null;
  return (
    <section className="mt-9">
      <h2 className="font-sans text-[15px] font-normal text-muted-foreground">{title}</h2>
      <p className="mt-1 break-words font-display text-[23px] leading-snug text-foreground">{main}</p>
      {rest.map((l) => <p key={l} className="mt-2 break-words text-[16px] leading-relaxed text-foreground/85">{l}</p>)}
      {children}
    </section>
  );
}
