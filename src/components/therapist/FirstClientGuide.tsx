import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';

interface FirstClientGuideProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unified add-client mutation (existing user OR external — backend decides). */
  onAdd: (payload: { name: string; email: string; note?: string }) => Promise<void>;
  isInviting: boolean;
}

/**
 * Single-screen guided flow shown when a therapist has zero clients.
 * One headline, three fields, one button. Uses the unified add-client
 * backend so the therapist never has to think about "internal vs external".
 */
export function FirstClientGuide({
  open,
  onOpenChange,
  onAdd,
  isInviting,
}: FirstClientGuideProps) {
  const { user } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const defaultNote = "Hi. I'd love to invite you onto Theralink so we can stay connected between sessions.";
  const [note, setNote] = useState(defaultNote);

  useEffect(() => {
    if (!open) {
      setFirstName('');
      setEmail('');
      setNote(defaultNote);
    }
  }, [open, defaultNote]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSend = async () => {
    if (!emailValid || !firstName.trim()) return;
    await onAdd({
      name: firstName.trim(),
      email: email.trim(),
      note: note.trim() || undefined,
    });
  };


  const handleSkip = async () => {
    if (user) {
      await (supabase as any)
        .from('profiles')
        .update({ dismissed_first_client_prompt: true })
        .eq('id', user.id);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-primary mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            One step to get going
          </div>
          <DialogTitle className="text-2xl font-display font-light leading-tight">
            Add your first client. Takes 30 seconds.
          </DialogTitle>
          <DialogDescription>
            We'll send them a private invite. You can change everything later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="fcg-first">Client first name</Label>
            <Input
              id="fcg-first"
              autoFocus
              placeholder="e.g. Sarah"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fcg-email">Client email</Label>
            <Input
              id="fcg-email"
              type="email"
              placeholder="client@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">
              We'll email them a private invite. they don't need a Theralink account yet.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fcg-note">A short note (optional)</Label>
            <Textarea
              id="fcg-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="resize-none text-sm"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={isInviting || !emailValid || !firstName.trim()}
            className="w-full rounded-full h-11"
            size="lg"
          >
            {isInviting ? 'Sending invite…' : 'Send invite'}
          </Button>

          <div className="pt-3 border-t">
            <p className="text-xs font-medium mb-2 text-center text-muted-foreground uppercase tracking-wide">
              Or share a link
            </p>
            <TherapistInviteLinkCard variant="plain" />
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="block mx-auto text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            Skip for now
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
