import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useSay } from '@/i18n/plain';

const LINE = 'mt-4 rounded-2xl bg-muted px-4 py-3 text-left text-[15px] leading-relaxed text-foreground';

/** Shown before someone goes on: their therapist will be told. */
export function TherapistWillBeTold() {
  const { t } = useTranslation('support');
  const { hasTherapist } = useLinkedTherapist();
  return (
    <div role="status">
      {hasTherapist && <p className={LINE}>{t('chatContainer.crisisDialog.therapistNote', 'If you carry on, your therapist will get a short note that you may be struggling. They may not see it for hours or days.')}</p>}
    </div>
  );
}

/** Tells the connected therapist, and says so only once it is true. The server sends one alert an hour at most. */
export function TellTherapist() {
  const { t } = useTranslation('support');
  const say = useSay();
  const { user } = useAuth();
  const userId = user?.id;
  const [result, setResult] = useState<'told' | 'failed' | null>(null);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    const tell = async () => {
      try {
        const { data, error } = await supabase.rpc('tell_therapist_not_safe' as never);
        if (live) setResult(error ? 'failed' : (data as unknown) === true ? 'told' : null);
      } catch {
        if (live) setResult('failed');
      }
    };
    void tell();
    return () => { live = false; };
  }, [userId]);

  return (
    <div role="status">
      {result === 'told' && <p className={LINE}>{t('chatContainer.crisisDialog.therapistSent', 'Your therapist will get a short note that you may be struggling. They may not see it for hours or days.')}</p>}
      {result === 'failed' && <p className={LINE}>{say('Your therapist could not be told. Please use Get help now.')}</p>}
    </div>
  );
}
