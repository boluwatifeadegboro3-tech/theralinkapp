import { type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/** Marks a link as opened from the Trust Centre, so its Back steps back instead of adding a screen. */
export const FROM_TRUST = { fromTrust: true } as const;

/**
 * "Back to Trust Centre". Opened from the Trust Centre it steps back one
 * screen; opened any other way it replaces this page with the Trust Centre.
 * Either way the Trust Centre's own Back never returns here.
 */
export function BackToTrust({ children, className }: { children: ReactNode; className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const cameFromTrust = (location.state as { fromTrust?: boolean } | null)?.fromTrust === true;
  return (
    <button
      type="button"
      onClick={() => (cameFromTrust ? navigate(-1) : navigate('/trust', { replace: true }))}
      className={className ?? 'inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {children}
    </button>
  );
}
