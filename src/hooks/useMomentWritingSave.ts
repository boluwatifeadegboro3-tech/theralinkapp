import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { saveToolEntry } from '@/lib/toolEntry';
import { toast } from '@/hooks/use-toast';

let guestNoticeShown = false;

/** Tell a signed-out visitor once per visit that writing isn't kept; never block them. */
export function noteGuestWritingNotSaved(message: string) {
  if (guestNoticeShown) return;
  guestNoticeShown = true;
  toast({ title: message });
}

/** Keep writing on screen when a save fails, and never announce an unsaved entry as saved. */
export function useMomentWritingSave(toolType: string) {
  const { user } = useAuth();
  const { t } = useTranslation('moments');
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const save = async (entryData: Record<string, string>): Promise<boolean> => {
    if (busy.current) return false;
    const written = Object.fromEntries(Object.entries(entryData).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    if (!Object.keys(written).length) return true;
    // Moments are open to everyone. Without an account the exercise still
    // carries on; the words just are not kept anywhere.
    if (!user?.id) {
      noteGuestWritingNotSaved(t('newMoments.notSavedGuest', "Carry on. Your words aren't saved because you're not signed in."));
      return true;
    }
    busy.current = true;
    setSaving(true);
    try {
      const result = await saveToolEntry({ userId: user.id, toolType, entryData: written });
      if (result.error) throw result.error;
      void import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: Object.values(written).join('\n'), source_type: 'tool_entry' })).catch(() => {});
      return true;
    } catch {
      toast({ title: t('newMoments.saveFailed', 'Your words are still here. Saving failed; please try again.'), variant: 'destructive' });
      return false;
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  return { save, saving };
}