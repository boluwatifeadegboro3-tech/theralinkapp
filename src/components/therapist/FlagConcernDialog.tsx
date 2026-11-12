import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Flag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { invokeFn } from '@/lib/invokeFn';
import { useToast } from '@/hooks/use-toast';

const MAX_NOTE_LENGTH = 1000;

interface FlagConcernDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientUserId: string;
  clientName: string;
  /** Pre-fills the note field (e.g. when offered from a crisis-tagged session note), still requires the therapist to review/confirm before it's sent. */
  initialNote?: string;
  onFlagged?: () => void;
}

/**
 * Therapist-initiated "Flag a concern" action — the only place in the
 * therapist console that creates a risk_flags row from a therapist's own
 * clinical judgment (every other risk_flags write is system-generated).
 * Always requires a free-text note explaining the concern; never fires
 * silently. Reused as-is from ClientDetailSheet, TherapistWorkspace, and
 * the crisis session-note confirmation (SessionNotesEditor) — the write
 * logic lives only in the flag-client-concern edge function.
 */
export function FlagConcernDialog({
  open,
  onOpenChange,
  clientUserId,
  clientName,
  initialNote = '',
  onFlagged,
}: FlagConcernDialogProps) {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [note, setNote] = useState(initialNote);
  const [submitting, setSubmitting] = useState(false);

  // Re-seed the draft whenever the dialog is (re)opened with a different
  // suggested note (e.g. the crisis-note confirmation offers a fresh
  // draft each time), without clobbering what the therapist is mid-typing
  // while it stays open.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-seeding the draft only on open (a prop-driven reset when the dialog is reopened, never derivable purely during render since the therapist may then edit it freely while it stays open)
    if (open) setNote(initialNote);
  }, [open, initialNote]);

  const canSubmit = note.trim().length > 0 && !submitting;

  const handleSubmit = async () => {
    const trimmed = note.trim();
    if (!trimmed) return;
    setSubmitting(true);
    const { error } = await invokeFn('flag-client-concern', {
      client_user_id: clientUserId,
      note: trimmed,
    });
    setSubmitting(false);

    if (error) {
      toast({
        title: t('flagConcernDialog.errorTitle'),
        description: t('flagConcernDialog.errorDesc'),
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: t('flagConcernDialog.successTitle'),
      description: t('flagConcernDialog.successDesc', { name: clientName }),
    });
    setNote('');
    onOpenChange(false);
    onFlagged?.();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) setNote(''); onOpenChange(o); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Flag className="h-4 w-4 text-destructive" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              {t('flagConcernDialog.eyebrow')}
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            {t('flagConcernDialog.title', { name: clientName })}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {t('flagConcernDialog.description', { name: clientName })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          <Label htmlFor="flag-concern-note">{t('flagConcernDialog.noteLabel')}</Label>
          <Textarea
            id="flag-concern-note"
            placeholder={t('flagConcernDialog.notePlaceholder')}
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE_LENGTH))}
            rows={5}
          />
          <p className="text-[11px] text-muted-foreground text-right">{note.length} / {MAX_NOTE_LENGTH}</p>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>{t('flagConcernDialog.cancel')}</Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={!canSubmit}>
            {submitting ? t('flagConcernDialog.sending') : t('flagConcernDialog.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
