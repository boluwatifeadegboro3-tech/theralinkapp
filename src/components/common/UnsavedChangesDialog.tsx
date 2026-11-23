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

interface UnsavedChangesDialogProps {
  guard: UnsavedChangesGuard;
  /** What will be lost, in plain words, e.g. "your answers to tonight's questions". */
  whatIsLost?: string;
}

/** "Leave without saving?" prompt shown when a guarded screen is left mid-edit. */
export function UnsavedChangesDialog({ guard, whatIsLost }: UnsavedChangesDialogProps) {
  const { t } = useTranslation('common');
  const { blocker } = guard;
  const open = blocker.state === 'blocked';
  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!next && blocker.state === 'blocked') blocker.reset(); }}>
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
          <AlertDialogCancel onClick={() => blocker.state === 'blocked' && blocker.reset()}>
            {t('unsaved.keepEditing', 'Keep editing')}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => blocker.state === 'blocked' && blocker.proceed()}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {t('unsaved.discard', 'Discard and leave')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
