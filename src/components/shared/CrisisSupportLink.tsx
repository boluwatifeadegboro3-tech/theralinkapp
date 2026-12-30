import { useEffect, useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { CrisisSupport } from '@/components/shared/CrisisSupport';

interface Props {
  label?: string;
  className?: string;
  /** The line used at the foot of a screen: "In danger right now? Get help now". */
  footer?: boolean;
  /**
   * Bump this to a new, higher number to force the dialog open once (e.g.
   * when a deterministic crisis-keyword scan finds something new). This is
   * a surfacing aid only — it never gates or replaces the always-available
   * manual trigger below.
   */
  openSignal?: number;
}

/**
 * A quiet, always-available way to reach crisis support from any surface.
 * Never gated behind product logic — real emergencies must never depend on it.
 */
export function CrisisSupportLink({ label, className = '', footer = false, openSignal }: Props) {
  const { t } = useTranslation(['support', 'auth']);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opening this dialog in response to an external openSignal trigger; open is also user-toggled via the Dialog's own onOpenChange, so it can't be purely derived during render
    if (openSignal) setOpen(true);
  }, [openSignal]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {footer ? (
        <p className={`text-[15px] text-muted-foreground ${className}`}>
          {t('auth:onboarding.step1.dangerLine')}{' '}
          <DialogTrigger asChild>
            <button type="button" className="inline-block min-h-11 rounded font-semibold text-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
              {t('auth:onboarding.step1.dangerLink')}
            </button>
          </DialogTrigger>
        </p>
      ) : (
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn('inline-flex items-center gap-1.5 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors', className)}
        >
          <LifeBuoy className="h-3.5 w-3.5" aria-hidden />
          {label ?? t('crisisSupportLink.defaultLabel')}
        </button>
      </DialogTrigger>
      )}
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('crisisSupportLink.dialogTitle')}</DialogTitle>
        </DialogHeader>
        <CrisisSupport />
      </DialogContent>
    </Dialog>
  );
}
