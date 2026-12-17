import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { CRISIS_WORDS_EVENT } from '@/lib/crisisWatch';

/** Mounted once in the app shell; opens when saved writing holds crisis words. */
export function CrisisWatchDialog() {
  const { t } = useTranslation('support');
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(CRISIS_WORDS_EVENT, show);
    return () => window.removeEventListener(CRISIS_WORDS_EVENT, show);
  }, []);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('crisisWatch.title', 'Your words are saved')}</DialogTitle>
          <DialogDescription>{t('crisisWatch.body', 'Some of what you wrote sounds really heavy. You do not have to carry it alone: a person can talk with you right now.')}</DialogDescription>
        </DialogHeader>
        <CrisisSupport />
      </DialogContent>
    </Dialog>
  );
}
