import { Button } from '@/components/ui/button';
import type { TherapistView } from './TherapistSidebar';
import { useSay } from '@/i18n/plain';

/** The client page before anyone connects: one sentence and one thing to do. */
export function WorkspaceEmptyState({ onNavigate }: { onNavigate?: (view: TherapistView) => void }) {
  const say = useSay();
  return (
    <div className="mx-auto min-w-0 max-w-3xl pt-6">
      <h1 className="font-display text-[34px] font-normal leading-tight text-foreground">{say('Client workspace')}</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">{say('No clients connected yet. When a client connects, everything for them lives here.')}</p>
      <Button className="mt-7 h-12 w-full rounded-full sm:w-auto sm:px-8" onClick={() => onNavigate?.('clients')}>{say('Invite your first client')}</Button>
    </div>
  );
}
