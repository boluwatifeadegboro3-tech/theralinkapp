import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSay } from '@/i18n/plain';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';

interface FirstClientGuideProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unified add-client mutation (existing user OR external — backend decides). */
  onAdd: (payload: { name: string; email: string }) => Promise<void>;
  isInviting: boolean;
}

/**
 * A therapist's first client: a name, an email and one button, with a link to
 * share instead for anyone who prefers it.
 */
export function FirstClientGuide({
  open,
  onOpenChange,
  onAdd,
  isInviting,
}: FirstClientGuideProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [linkOpen, setLinkOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets independent form state when the dialog closes; not derivable from `open` during render since the fields must stay editable while open
      setFirstName('');
      setEmail('');
      setLinkOpen(false);
    }
  }, [open]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSend = async () => {
    if (!emailValid || !firstName.trim()) return;
    await onAdd({
      name: firstName.trim(),
      email: email.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-left font-display text-[28px] font-normal leading-tight">{say('Add your first client')}</DialogTitle>
          <DialogDescription className="text-left text-[15px]">{t('firstClientGuide.emailHint')}</DialogDescription>
        </DialogHeader>

        <form className="space-y-4 pt-1" onSubmit={(e) => { e.preventDefault(); void handleSend(); }}>
          <div className="space-y-1.5">
            <Label htmlFor="fcg-first">{t('firstClientGuide.firstNameLabel')}</Label>
            <Input id="fcg-first" autoFocus value={firstName} onChange={(e) => setFirstName(e.target.value)} className="h-12 rounded-2xl text-[16px]" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="fcg-email">{t('firstClientGuide.emailLabel')}</Label>
            <Input id="fcg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-2xl text-[16px]" />
          </div>
          <Button type="submit" disabled={isInviting || !emailValid || !firstName.trim()} className="h-12 w-full rounded-full text-[16px]">
            {isInviting ? t('firstClientGuide.sendingInvite') : t('firstClientGuide.sendInvite')}
          </Button>
        </form>

        {/* The link is made only when someone asks for it. */}
        {linkOpen ? <TherapistInviteLinkCard variant="plain" className="border-t border-border pt-4" /> : (
          <button
            type="button"
            onClick={() => setLinkOpen(true)}
            className="mx-auto flex min-h-11 items-center rounded px-2 text-[15px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground"
          >
            {t('firstClientGuide.shareLink')}
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
