import { useTranslation } from 'react-i18next';
import { AlertTriangle, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { CrisisSupport } from '@/components/shared/CrisisSupport';

interface TheraCrisisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Whether the person has an active therapist connection (who gets a note if they carry on). */
  hasTherapist: boolean;
  onGetHelp: () => void;
  onContinue: () => void;
}

/**
 * Shown before a message with crisis language is sent to Thera. Honest about
 * who sees it: Theralink is not monitored by a person, so the crisis routes
 * for the person's country are the real help. A connected therapist gets a
 * note if they carry on, and the person is told that before they choose.
 */
export function TheraCrisisDialog({ open, onOpenChange, hasTherapist, onGetHelp, onContinue }: TheraCrisisDialogProps) {
  const { t } = useTranslation(['support']);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-2">
            <AlertTriangle className="h-6 w-6 text-destructive" aria-hidden="true" />
          </div>
          <DialogTitle className="text-center">{t('support:chatContainer.crisisDialog.title', 'Your safety matters most')}</DialogTitle>
          <DialogDescription className="text-center">
            {t('support:chatContainer.crisisDialog.description', "It sounds like you may be going through something serious. Thera can't help in a crisis.")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <p className="text-sm text-foreground">
            {t('support:chatContainer.crisisDialog.notMonitored', "No one at Theralink is watching this conversation, and no one will reach out. Please contact one of these now. They're people who can help.")}
          </p>
          {hasTherapist && (
            <p className="text-sm text-muted-foreground">
              {t('support:chatContainer.crisisDialog.therapistNote', 'If you carry on, your therapist will get a short note that you may be struggling. They may not see it for hours or days.')}
            </p>
          )}
          <CrisisSupport compact />
          <Button variant="destructive" className="w-full gap-2" onClick={onGetHelp}>
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            {t('support:chatContainer.crisisDialog.viewAllResources', 'View All Crisis Resources')}
          </Button>
          <Button variant="outline" className="w-full text-muted-foreground text-sm" onClick={onContinue}>
            {t('support:chatContainer.crisisDialog.continueAnyway', 'Continue chatting with Thera anyway')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
