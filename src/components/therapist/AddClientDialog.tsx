import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';

export interface AddClientPayload {
  name: string;
  email: string;
  note?: string;
}

interface AddClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Unified flow: therapist enters name + email + optional note.
   * The backend routes automatically — if the email already has a
   * Theralink account, a pending connection is created in-app; if
   * not, an external client is created and an invite email is sent.
   */
  onAdd: (payload: AddClientPayload) => Promise<void>;
  isInviting: boolean;
}

export function AddClientDialog({ open, onOpenChange, onAdd, isInviting }: AddClientDialogProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = name.trim().length > 0 && emailValid && !isInviting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    await onAdd({
      name: name.trim(),
      email: email.trim(),
      note: note.trim() || undefined,
    });
  };

  useEffect(() => {
    if (!open) {
      setName('');
      setEmail('');
      setNote('');
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a client</DialogTitle>
          <DialogDescription>
            We'll invite them by email. If they already use Theralink, they'll see a request
            to connect. If not, they'll get a private invite to sign up. no code needed.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="client-name">Their name</Label>
            <Input
              id="client-name"
              placeholder="e.g. Sam Taylor"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-email">Their email</Label>
            <Input
              id="client-email"
              type="email"
              placeholder="client@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={email.length > 0 && !emailValid}
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground">
              Required. this is how we reach them.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-note">A short note (optional)</Label>
            <Textarea
              id="client-note"
              placeholder="A one-liner they'll see in the invitation."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
            />
          </div>

          <div className="pt-2 border-t">
            <p className="text-sm font-medium mb-3">Or share your invite link</p>
            <TherapistInviteLinkCard variant="plain" />
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {isInviting ? 'Sending…' : 'Send invitation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
