import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { UnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';

interface DiscardChangesDialogProps {
  open: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
  /** What will be lost, in plain words, e.g. "your answers to tonight's questions". */
  whatIsLost?: string;
}

/** "Leave without saving?" prompt, for leaving a task inside the same screen. */
export function DiscardChangesDialog({ open, onKeepEditing, onDiscard, whatIsLost }: DiscardChangesDialogProps) {
  const { t } = useTranslation('common');
  // Pressing "Discard and leave" also closes the dialog, which would report
  // "keep editing" in the same click and cancel the leave. Remember the
  // choice so the close that follows is ignored.
  const discarding = useRef(false);
  useEffect(() => { if (!open) discarding.current = false; }, [open]);
  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!next && open && !discarding.current) onKeepEditing(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('unsaved.title', 'Leave without saving?')}</AlertDialogTitle>
          <AlertDialogDescription>
            {whatIsLost
              ? t('unsaved.bodyWith', { what: whatIsLost, defaultValue: "You'll lose {{what}}. This can't be undone." })
              : t('unsaved.body', "You'll lose what you've written here. This can't be undone.")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => { if (!discarding.current) onKeepEditing(); }}>{t('unsaved.keepEditing', 'Keep editing')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => { discarding.current = true; onDiscard(); }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {t('unsaved.discard', 'Discard and leave')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface UnsavedChangesDialogProps {
  guard: UnsavedChangesGuard;
  whatIsLost?: string;
}

/** "Leave without saving?" prompt shown when a guarded screen is left mid-edit. */
export function UnsavedChangesDialog({ guard, whatIsLost }: UnsavedChangesDialogProps) {
  const { blocker } = guard;
  return (
    <DiscardChangesDialog
      open={blocker.state === 'blocked'}
      whatIsLost={whatIsLost}
      onKeepEditing={() => blocker.state === 'blocked' && blocker.reset()}
      onDiscard={() => blocker.state === 'blocked' && blocker.proceed()}
    />
  );
}
