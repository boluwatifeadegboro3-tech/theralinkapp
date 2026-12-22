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
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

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
  const [noteOpen, setNoteOpen] = useState(false);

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
      setNoteOpen(false);
    }
  }, [open]);

  const field = 'h-12 rounded-full bg-card px-4';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">{t('addClientDialog.titleEmail', 'Invite by email')}</DialogTitle>
          <DialogDescription>{t('addClientDialog.descriptionShort', "They'll get a private invitation from you.")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {!canAddClient && (
            <div role="note" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-3">
              <p className="text-sm">{t('addClientDialog.limitShort', 'Your plan is full.')}</p>
              {onUpgrade && <button type="button" onClick={onUpgrade} className="min-h-9 text-sm font-semibold text-primary hover:underline">{t('addClientDialog.upgrade', 'Upgrade')}</button>}
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="client-name">{t('addClientDialog.nameShort', 'Name')}</Label>
            <Input id="client-name" className={field} placeholder={t('addClientDialog.namePlaceholder')} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="client-email">{t('addClientDialog.emailShort', 'Email')}</Label>
            <Input id="client-email" className={field} type="email" placeholder={t('addClientDialog.emailPlaceholder')} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={email.length > 0 && !emailValid} autoComplete="off" />
          </div>
          {noteOpen ? (
            <div className="space-y-1.5">
              <Label htmlFor="client-note">{t('addClientDialog.noteShort', 'Note')}</Label>
              <Textarea id="client-note" className="rounded-2xl bg-card" placeholder={t('addClientDialog.notePlaceholder')} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} autoFocus />
            </div>
          ) : (
            <button type="button" onClick={() => setNoteOpen(true)} className="min-h-11 text-sm font-semibold text-primary hover:underline">
              + {t('addClientDialog.addNote', 'Add a short note')}
            </button>
          )}
        </div>

        <Button onClick={handleSubmit} disabled={!canSubmit} className="mt-3 h-12 w-full rounded-full">
          {isInviting ? t('addClientDialog.sending') : t('addClientDialog.sendInvitation')}
        </Button>
        <p className="text-center text-[12.5px] text-muted-foreground">{t('addClientDialog.freeLine', 'Connecting is free for them. Sessions are paid separately.')}</p>
      </DialogContent>
    </Dialog>
  );
}
