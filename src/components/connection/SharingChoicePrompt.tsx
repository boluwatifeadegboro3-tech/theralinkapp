import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { getSharingChoice, type SharingAnswer } from '@/lib/sharingChoice';
import { SharingChoiceForm } from './SharingChoiceForm';

/** Only calm landing screens: never on top of a check-in, a Moment or crisis help. */
const ASK_ON = ['/dashboard', '/my-therapist'];
const laterKey = (userId: string) => `theralink_sharing_later_${userId}`;

/**
 * Asks a connected client, once, what their therapist may see. It covers every
 * way of connecting (invitation, code, request accepted later), because it
 * looks at the connection itself. Until they answer, nothing is shared.
 */
export function SharingChoicePrompt({ pathname }: { pathname: string }) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const [ask, setAsk] = useState<{ hasSaved: boolean } | null>(null);
  const userId = user?.id;
  const here = ASK_ON.includes(pathname);

  useEffect(() => {
    if (!here || !userId) return;
    try { if (sessionStorage.getItem(laterKey(userId))) return; } catch { /* storage blocked: ask */ }
    let alive = true;
    void getSharingChoice().then((c) => {
      if (alive && c.status === 'undecided' && c.connected) setAsk({ hasSaved: c.hasSaved });
    });
    return () => { alive = false; };
  }, [here, userId]);

  if (!ask || !here || !userId) return null;

  const later = () => {
    try { sessionStorage.setItem(laterKey(userId), '1'); } catch { /* asked again next time */ }
    setAsk(null);
  };
  const done = (a: SharingAnswer) => {
    setAsk(null);
    const shared = a.checkIns || a.practices || a.moments;
    toast({
      title: shared ? t('sharingChoice.savedShared', 'Your choice is saved') : t('sharingChoice.savedPrivate', 'Everything stays private'),
      description: t('sharingChoice.savedBody', 'You can change this at any time in Privacy.'),
    });
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) later(); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-[26px] font-normal leading-tight">{t('sharingChoice.title', 'What can your therapist see?')}</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed">
            {t('sharingChoice.intro', "You're connected, and nothing is shared yet. Sharing helps them understand your week. You can change this at any time in Privacy.")}
          </DialogDescription>
        </DialogHeader>
        <SharingChoiceForm hasSaved={ask.hasSaved} onDone={done} onLater={later} />
      </DialogContent>
    </Dialog>
  );
}
