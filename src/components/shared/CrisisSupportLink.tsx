import { useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { CrisisSupport } from '@/components/shared/CrisisSupport';

interface Props {
  label?: string;
  className?: string;
}

/**
 * A quiet, always-available way to reach crisis support from any surface.
 * Never gated behind product logic — real emergencies must never depend on it.
 */
export function CrisisSupportLink({ label = 'Need urgent help?', className = '' }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={`inline-flex items-center gap-1.5 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors ${className}`}
        >
          <LifeBuoy className="h-3.5 w-3.5" aria-hidden />
          {label}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Urgent support</DialogTitle>
        </DialogHeader>
        <CrisisSupport />
      </DialogContent>
    </Dialog>
  );
}
