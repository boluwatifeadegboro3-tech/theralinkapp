import { toast } from '@/hooks/use-toast';
import i18n from '@/i18n';

/**
 * Shown whenever someone's work could not be saved. Callers must keep the
 * words on screen, so the message stays true and trying again works.
 */
export function notifySaveFailed() {
  toast({
    title: i18n.t('tools:saveFailed.title', 'Not saved yet'),
    description: i18n.t('tools:saveFailed.body', 'Your words are still here. Check your connection and try again.'),
    variant: 'destructive',
  });
}
