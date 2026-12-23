import { toast } from '@/hooks/use-toast';
import i18n from '@/i18n';

/**
 * Shown when a change (a removal, a switch, an edit) did not reach the
 * database. Callers must first put the screen back to what is really stored.
 */
export function notifyChangeFailed() {
  toast({
    title: i18n.t('common:errors.generic', 'Something went wrong'),
    description: i18n.t('common:changeFailed.body', 'That change was not saved. Please try again.'),
    variant: 'destructive',
  });
}
