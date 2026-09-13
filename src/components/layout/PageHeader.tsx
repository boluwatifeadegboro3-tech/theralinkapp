import type { ReactNode } from 'react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';

interface PageHeaderProps {
  title: ReactNode;
  backAriaLabel?: string;
}

/**
 * Sticky back-button + title header shared by the simple detail/full-screen
 * pages (Progress, Insights, wellbeing goal/area pages). Not for pages with
 * a richer nav (Dashboard, Settings) — those keep their own headers.
 */
export function PageHeader({ title, backAriaLabel = 'Back' }: PageHeaderProps) {
  return (
    <header
      className="sticky top-0 z-10 backdrop-blur-sm border-b px-4 py-3 flex items-center gap-3"
      style={{ background: 'rgba(250,248,243,0.92)', borderColor: 'hsl(var(--cream-deep))' }}
    >
      <SmartBackButton label="" size="icon" ariaLabel={backAriaLabel} />
      <h1 className="font-semibold text-lg flex-1" style={{ color: 'hsl(var(--ink))' }}>{title}</h1>
    </header>
  );
}
