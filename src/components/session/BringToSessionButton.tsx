import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Bookmark, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { toast } from '@/hooks/use-toast';
import { addSessionTopic, buildSessionTopicText, type SessionTopicSource } from '@/lib/sessionTopics';
import { cn } from '@/lib/utils';

interface BringToSessionButtonProps {
  /** The note saved to "To bring up". */
  text: string;
  source: SessionTopicSource;
  className?: string;
}

/**
 * One tap adds this to "To bring up" for the next session. Shows only for
 * people connected to a therapist, since the list is for that session.
 */
export function BringToSessionButton({ text, source, className }: BringToSessionButtonProps) {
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
      toast({ title: "Couldn't save that", description: 'Please try again.', variant: 'destructive' });
      return;
    }
    setState('saved');
    qc.invalidateQueries({ queryKey: ['week-snapshot', user.id] });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={save}
      disabled={state !== 'idle'}
      aria-live="polite"
      className={cn('gap-2', className)}
    >
      {state === 'saved' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
      {state === 'saved' ? 'Added for your next session' : state === 'saving' ? 'Saving…' : 'Bring to my next session'}
    </Button>
  );
}
