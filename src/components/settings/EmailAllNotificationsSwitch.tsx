import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

/** One switch: email me a copy of every in-app notification. */
export function EmailAllNotificationsSwitch() {
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const { toast } = useToast();
  const [on, setOn] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('notification_preferences')
      .select('email_all_notifications')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        // Stays switched off for changes until the saved choice is known.
        if (error) return;
        if (data) setOn((data as { email_all_notifications?: boolean }).email_all_notifications !== false);
        setLoaded(true);
      });
  }, [user]);

  const change = async (v: boolean) => {
    if (!user) return;
    setOn(v);
    const { error } = await supabase
      .from('notification_preferences')
      .upsert({ user_id: user.id, email_all_notifications: v } as never, { onConflict: 'user_id' });
    if (error) {
      setOn(!v);
      toast({
        title: t('emailAllNotifications.saveFailed', { defaultValue: "Couldn't save that setting" }),
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-0.5">
        <Label htmlFor="email-all" className="text-sm">
          {t('emailAllNotifications.label', { defaultValue: 'Email me my notifications' })}
        </Label>
        <p className="text-xs text-muted-foreground">
          {t('emailAllNotifications.desc', { defaultValue: 'Get an email whenever something new appears in your notifications.' })}
        </p>
      </div>
      <Switch id="email-all" checked={on} onCheckedChange={change} disabled={!loaded} />
    </div>
  );
}
