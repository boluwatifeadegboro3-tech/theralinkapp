import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
   * not, an invitation is sent. Neither path connects before acceptance.
   */
  onAdd: (payload: AddClientPayload) => Promise<void>;
  isInviting: boolean;
  canAddClient?: boolean;
  onUpgrade?: () => void;
}

export function AddClientDialog({ open, onOpenChange, onAdd, isInviting, canAddClient = true, onUpgrade }: AddClientDialogProps) {
  const { t } = useTranslation('therapist');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = canAddClient && name.trim().length > 0 && emailValid && !isInviting;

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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets independent form state when the dialog closes; not derivable from `open` during render since the fields must stay editable while open
      setName('');
      setEmail('');
      setNote('');
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('addClientDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('addClientDialog.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {!canAddClient && (
            <div role="note" className="space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
              <p className="text-sm leading-relaxed">Your plan’s client limit has been reached. Upgrade before inviting or connecting another client.</p>
              {onUpgrade && <Button variant="outline" onClick={onUpgrade}>View upgrade options</Button>}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="client-name">{t('addClientDialog.nameLabel')}</Label>
            <Input
              id="client-name"
              placeholder={t('addClientDialog.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-email">{t('addClientDialog.emailLabel')}</Label>
            <Input
              id="client-email"
              type="email"
              placeholder={t('addClientDialog.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={email.length > 0 && !emailValid}
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground">
              {t('addClientDialog.emailHint')}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-note">{t('addClientDialog.noteLabel')}</Label>
            <Textarea
              id="client-note"
              placeholder={t('addClientDialog.notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={500}
              rows={3}
            />
          </div>

          <p className="text-sm leading-6 text-muted-foreground">Your client gets a private invitation naming you. Connecting and using check-ins, practices and shared care are free; therapy sessions and the optional Thera Plus upgrade are separate. They only connect after accepting. Your note appears inside Theralink, not in the email.</p>

          {canAddClient && <div className="pt-2 border-t">
            <p className="text-sm font-medium mb-3">{t('addClientDialog.shareLinkLabel')}</p>
            <p className="mb-3 text-xs leading-5 text-muted-foreground">A shared code asks the client to complete intake, then waits for your review. For an existing client, send the email invitation above.</p>
            <TherapistInviteLinkCard variant="plain" />
          </div>}
        </div>

        <DialogFooter className="mt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('addClientDialog.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {isInviting ? t('addClientDialog.sending') : t('addClientDialog.sendInvitation')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
