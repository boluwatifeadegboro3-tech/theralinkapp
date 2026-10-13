import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDay14Recheck } from '@/hooks/useDay14Recheck';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TheralinkMark } from '@/components/TheralinkMark';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';

export function Day14RecheckModal() {
  const { t } = useTranslation('dashboard');
  const { show, dismiss, complete } = useDay14Recheck();
  const navigate = useNavigate();
  // Wait its turn if another prompt is already on screen.
  const canShow = useOverlaySlot('day14-recheck', OVERLAY_PRIORITY.day14, show);

  if (!canShow) return null;

  const onRetune = async () => {
    await complete();
    navigate('/profile?section=focus');
  };

  return (
    <Dialog open={show} onOpenChange={(o) => !o && dismiss()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <TheralinkMark className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              {t('day14RecheckModal.eyebrow')}
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            {t('day14RecheckModal.title')}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {t('day14RecheckModal.description')}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={dismiss}>
            {t('day14RecheckModal.notNow')}
          </Button>
          <Button onClick={onRetune}>{t('day14RecheckModal.retune')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
