import { ReactNode } from 'react';

interface PagePurposeProps {
  eyebrow?: string;
  children: ReactNode;
}

/**
 * A short, one-line description that gives every feature page a purpose.
 * Renders an eyebrow + descriptive sentence so new users always know what
 * a page is for at a glance.
 */
export function PagePurpose({ eyebrow = 'What this is for', children }: PagePurposeProps) {
  return (
    <div className="rounded-2xl border-[1.5px] border-card-border bg-card/60 px-4 py-3 mb-4">
      <p className="eyebrow mb-1" style={{ color: 'hsl(var(--sage))' }}>{eyebrow}</p>
      <p className="text-sm text-foreground/85 leading-snug">{children}</p>
    </div>
  );
}
