import { useNavigate } from 'react-router-dom';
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
import { Sparkles } from 'lucide-react';
import { OVERLAY_PRIORITY, useOverlaySlot } from '@/lib/overlayQueue';

export function Day14RecheckModal() {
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
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Two weeks in
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            What's shifted in the last two weeks?
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            Your focus areas shape the support you see across Theralink. A 30-second re-tune
            keeps it relevant.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={dismiss}>
            Not now
          </Button>
          <Button onClick={onRetune}>Re-tune my focus</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
