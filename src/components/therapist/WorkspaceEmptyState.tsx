import { ClipboardList, UserPlus, Notebook, Target, MessageCircle, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { TherapistView } from './TherapistSidebar';
import { useSay } from '@/i18n/plain';

const SECTIONS = [
  { icon: ClipboardList, title: 'Session prep', text: 'A summary of check-ins and activity since your last session.' },
  { icon: Notebook, title: 'Notes', text: 'Private session notes and history.' },
  { icon: Target, title: 'Treatment plan', text: 'Concerns, goals, approach and between-session work, shared with the client when you choose.' },
  { icon: MessageCircle, title: 'Messages', text: 'Secure messages with the client.' },
  { icon: Receipt, title: 'Session payments', text: 'Session fees, paid upfront when the client books.' },
];

/** Workspace before any client connects: shows what each section holds, no sample data. */
export function WorkspaceEmptyState({ onNavigate }: { onNavigate?: (view: TherapistView) => void }) {
  const say = useSay();
  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-border pb-5 space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" aria-hidden="true" />
          <h3 className="text-2xl font-semibold text-foreground">{say('Client workspace')}</h3>
        </div>
        <p className="text-sm text-muted-foreground">{say('No clients connected yet. When a client connects, everything for them lives here.')}</p>
        <Button size="sm" className="gap-1.5" onClick={() => onNavigate?.('clients')}>
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" /> {say('Invite your first client')}
        </Button>
      </div>
      <ul className="divide-y divide-border">
        {SECTIONS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-foreground">{say(title)}</span>
              <span className="block text-xs leading-5 text-muted-foreground">{say(text)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
