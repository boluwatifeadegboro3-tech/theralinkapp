import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { haptics } from '@/utils/haptics';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface FollowUpSchedulerProps {
  onDone: () => void;
}

export function FollowUpScheduler({ onDone }: FollowUpSchedulerProps) {
  const { t } = useTranslation('emergency');
  const { user } = useAuth();
  const [scheduled, setScheduled] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSchedule = async () => {
    setLoading(true);
    haptics.tap();

    try {
      if (user) {
        // Schedule a follow-up via edge function
        await supabase.functions.invoke('schedule-spiral-followup', {
          body: { userId: user.id, delayMinutes: 120 },
        });
      }
      setScheduled(true);
      setTimeout(onDone, 1500);
    } catch {
      // Fail gracefully. still close
      setScheduled(true);
      setTimeout(onDone, 1500);
    } finally {
      setLoading(false);
    }
  };

  if (scheduled) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center px-6 pb-8"
      >
        <Check className="h-10 w-10 text-primary mb-4" />
        <p className="text-sm text-muted-foreground">{t('followUpScheduler.confirmed', "We'll check in with you in 2 hours")}</p>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center px-6 pb-8 text-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Bell className="h-8 w-8 text-primary mb-4 mx-auto" />
        <p className="text-lg text-foreground font-light mb-2">{t('followUpScheduler.checkInLater', 'Check in later?')}</p>
        <p className="text-sm text-muted-foreground mb-6">
          {t('followUpScheduler.description', 'We can send you a gentle reminder in 2 hours to see how you\'re feeling.')}
        </p>
        <div className="flex flex-col gap-2">
          <Button onClick={handleSchedule} disabled={loading}>
            {loading ? t('followUpScheduler.scheduling', 'Scheduling...') : t('followUpScheduler.yesRemindMe', 'Yes, remind me')}
          </Button>
          <Button variant="ghost" onClick={onDone} className="text-muted-foreground">
            {t('followUpScheduler.skip', 'Skip')}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
