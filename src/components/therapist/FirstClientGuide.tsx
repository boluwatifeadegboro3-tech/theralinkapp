import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { TherapistInviteLinkCard } from './TherapistInviteLinkCard';

interface FirstClientGuideProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unified add-client mutation (existing user OR external — backend decides). */
  onAdd: (payload: { name: string; email: string; note?: string }) => Promise<void>;
  isInviting: boolean;
}

/**
 * Single-screen guided flow shown when a therapist has zero clients.
 * One headline, three fields, one button. Uses the unified add-client
 * backend so the therapist never has to think about "internal vs external".
 */
export function FirstClientGuide({
  open,
  onOpenChange,
  onAdd,
  isInviting,
}: FirstClientGuideProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const defaultNote = t('firstClientGuide.defaultNote');
  const [note, setNote] = useState(defaultNote);

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets independent form state when the dialog closes; not derivable from `open` during render since the fields must stay editable while open
      setFirstName('');
      setEmail('');
      setNote(defaultNote);
    }
  }, [open, defaultNote]);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSend = async () => {
    if (!emailValid || !firstName.trim()) return;
    await onAdd({
      name: firstName.trim(),
      email: email.trim(),
      note: note.trim() || undefined,
    });
  };


  const handleSkip = async () => {
    if (user) {
      await (supabase as any)
        .from('profiles')
        .update({ dismissed_first_client_prompt: true })
        .eq('id', user.id);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-primary mb-2">
            <TheralinkMark className="h-3.5 w-3.5" />
            {t('firstClientGuide.eyebrow')}
          </div>
          <DialogTitle className="text-2xl font-display font-light leading-tight">
            {t('firstClientGuide.title')}
          </DialogTitle>
          <DialogDescription>
            {t('firstClientGuide.description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="fcg-first">{t('firstClientGuide.firstNameLabel')}</Label>
            <Input
              id="fcg-first"
              autoFocus
              placeholder={t('firstClientGuide.firstNamePlaceholder')}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fcg-email">{t('firstClientGuide.emailLabel')}</Label>
            <Input
              id="fcg-email"
              type="email"
              placeholder={t('firstClientGuide.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">
              {t('firstClientGuide.emailHint')}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fcg-note">{t('firstClientGuide.noteLabel')}</Label>
            <Textarea
              id="fcg-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="resize-none text-sm"
            />
          </div>

          <Button
            onClick={handleSend}
            disabled={isInviting || !emailValid || !firstName.trim()}
            className="w-full rounded-full h-11"
            size="lg"
          >
            {isInviting ? t('firstClientGuide.sendingInvite') : t('firstClientGuide.sendInvite')}
          </Button>

          <div className="pt-3 border-t">
            <p className="text-xs font-medium mb-2 text-center text-muted-foreground uppercase tracking-wide">
              {t('firstClientGuide.shareLink')}
            </p>
            <TherapistInviteLinkCard variant="plain" />
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="block mx-auto text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
          >
            {t('firstClientGuide.skip')}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
