import { AlertTriangle, Phone, LifeBuoy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onClose: () => void;
  terms?: string[];
}

// Shown when crisis language is detected in a check-in, journal, or reflection entry.
// Deliberately does NOT imply that help is already on the way through Theralink.
export function CrisisSupportDialog({ open, onClose, terms = [] }: Props) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <DialogTitle>We're glad you shared this.</DialogTitle>
          </div>
          <DialogDescription className="pt-2 text-sm leading-relaxed text-foreground/90">
            What you wrote suggests you may be going through something really hard right now.
            You deserve support that can reach you quickly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <p className="font-medium text-destructive">If you're in immediate danger</p>
            <p className="text-muted-foreground mt-1">
              Please contact your local emergency services or a crisis line now.
              They can help right away.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-3">
            <p className="font-medium text-foreground">A note about Theralink</p>
            <p className="text-muted-foreground mt-1">
              Your therapist does not see entries in real time and may not see this immediately.
              Theralink is a reflection tool between sessions, not a crisis service.
            </p>
          </div>

          {terms.length > 0 && (
            <p className="text-[11px] text-muted-foreground">
              Detected: {terms.slice(0, 3).join(', ')}
            </p>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Continue
          </Button>
          <Button
            onClick={() => {
              onClose();
              navigate('/get-help');
            }}
            className="w-full sm:w-auto"
          >
            <LifeBuoy className="h-4 w-4 mr-2" />
            See support options
          </Button>
          <a
            href="tel:988"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-destructive text-destructive-foreground px-4 py-2 text-sm font-medium hover:opacity-90 w-full sm:w-auto"
          >
            <Phone className="h-4 w-4" />
            Call for help
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
