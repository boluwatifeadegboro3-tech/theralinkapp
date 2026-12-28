import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ToastAction } from '@/components/ui/toast';
import { toast } from '@/hooks/use-toast';
import { adoptGuestMoment } from '@/lib/guestMoment';

/** Saves the Moment a visitor chose to keep before they had an account, once they reach Home. */
export function useKeptGuestMoment(userId: string | undefined) {
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  useEffect(() => {
    if (!userId) return;
    void adoptGuestMoment(userId).then((saved) => {
      if (!saved) return;
      const view = t('reflection.view');
      toast({
        title: t('reflection.reflectionSaved'),
        action: <ToastAction altText={view} onClick={() => navigate('/history?tab=moments')}>{view}</ToastAction>,
      });
    });
  }, [userId, t, navigate]);
}
