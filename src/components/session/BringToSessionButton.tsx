import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Bookmark, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { toast } from '@/hooks/use-toast';
import { addSessionTopic, buildSessionTopicText, type SessionTopicSource } from '@/lib/sessionTopics';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';

interface BringToSessionButtonProps {
  /** The note saved to "To bring up". */
  text: string;
  source: SessionTopicSource;
  className?: string;
  /** A short question shown above the button, in a framed box. Hidden with the button. */
  prompt?: string;
  /** A plain line in a list instead of a button. */
  row?: boolean;
}

/**
 * One tap adds this to "To bring up" for the next session. Shows only for
 * people connected to a therapist, since the list is for that session; the
 * optional question above it is hidden with it, so nobody without a
 * therapist is asked about a session they do not have.
 */
export function BringToSessionButton({ text, source, className, prompt, row }: BringToSessionButtonProps) {
  const say = useSay();
  const { user } = useAuth();
  const { hasTherapist, loading } = useLinkedTherapist();
  const qc = useQueryClient();
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');

  if (!user || loading || !hasTherapist || !buildSessionTopicText(text)) return null;

  const save = async () => {
    if (state !== 'idle') return;
    setState('saving');
    const ok = await addSessionTopic(user.id, text, source);
    if (!ok) {
      setState('idle');
      toast({ title: say("Couldn't save that"), description: say('Please try again.'), variant: 'destructive' });
      return;
    }
    setState('saved');
    qc.invalidateQueries({ queryKey: ['week-snapshot', user.id] });
  };

  const words = state === 'saved' ? say('Added for your next session') : state === 'saving' ? say('Saving…') : say('Bring to my next session');
  const Icon = state === 'saved' ? Check : Bookmark;
  if (row) {
    return (
      <button type="button" onClick={save} disabled={state !== 'idle'} aria-live="polite" className={cn('flex min-h-14 w-full items-center justify-between gap-4 py-3.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}>
        <span className="text-[17px] font-medium leading-snug text-foreground">{words}</span>
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
    );
  }
  const button = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={save}
      disabled={state !== 'idle'}
      aria-live="polite"
      className={cn('min-h-11 gap-2', prompt ? 'mt-3' : className)}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {words}
    </Button>
  );
  if (!prompt) return button;
  return (
    <div className={cn('rounded-2xl border border-card-border/70 p-5', className)}>
      <p className="text-sm font-medium text-foreground">{prompt}</p>
      {button}
    </div>
  );
}
