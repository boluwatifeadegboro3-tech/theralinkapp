import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { EmailAllNotificationsSwitch } from '@/components/settings/EmailAllNotificationsSwitch';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { usePushNotifications } from '@/hooks/usePushNotifications';

type Prefs = {
  push_session_request: boolean;
  push_new_connection: boolean;
  push_messages: boolean;
  push_system_updates: boolean;
  email_client_requests: boolean;
  email_client_messages: boolean;
};

const DEFAULTS: Prefs = {
  push_session_request: true,
  push_new_connection: true,
  push_messages: true,
  push_system_updates: true,
  email_client_requests: true,
  email_client_messages: true,
};

// Each switch decides one group of pushes (send-notification-push):
// messages, connections, session requests and changes, and system notices.
// Safety alerts and payments always come through.
const ROWS: { key: keyof Prefs; labelKey: string; descKey: string }[] = [
  { key: 'push_session_request', labelKey: 'therapistNotificationPreferencesCard.rows.sessions.label', descKey: 'therapistNotificationPreferencesCard.rows.sessions.desc' },
  { key: 'push_new_connection', labelKey: 'therapistNotificationPreferencesCard.rows.clientActivity.label', descKey: 'therapistNotificationPreferencesCard.rows.clientActivity.desc' },
  { key: 'push_messages', labelKey: 'therapistNotificationPreferencesCard.rows.messages.label', descKey: 'therapistNotificationPreferencesCard.rows.messages.desc' },
  { key: 'push_system_updates', labelKey: 'therapistNotificationPreferencesCard.rows.systemUpdates.label', descKey: 'therapistNotificationPreferencesCard.rows.systemUpdates.desc' },
];

const EMAIL_ROWS: { key: keyof Prefs; labelKey: string; descKey: string }[] = [
  { key: 'email_client_requests', labelKey: 'therapistNotificationPreferencesCard.emailRows.clientRequests.label', descKey: 'therapistNotificationPreferencesCard.emailRows.clientRequests.desc' },
  { key: 'email_client_messages', labelKey: 'therapistNotificationPreferencesCard.emailRows.clientMessages.label', descKey: 'therapistNotificationPreferencesCard.emailRows.clientMessages.desc' },
];

export function TherapistNotificationPreferencesCard() {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);
  const push = usePushNotifications();
  const [pushBusy, setPushBusy] = useState(false);
  const togglePush = async (on: boolean) => {
    setPushBusy(true);
    try {
      const ok = on ? await push.subscribe() : (await push.unsubscribe(), true);
      if (on && !ok) {
        toast({
          title: t('therapistNotificationPreferencesCard.pushFailedTitle', 'Push is not on'),
          description: push.permission === 'denied'
            ? t('therapistNotificationPreferencesCard.pushBlocked', 'Notifications are blocked for Theralink in your browser settings. Allow them there, then try again.')
            : t('therapistNotificationPreferencesCard.pushFailed', 'Your browser did not allow it. Please try again.'),
          variant: 'destructive',
        });
      }
    } finally {
      setPushBusy(false);
    }
  };

  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('notification_preferences')
      .select('push_session_request, push_new_connection, push_messages, push_system_updates, email_client_requests, email_client_messages')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        setLoadFailed(!!error);
        if (error) return;
        if (data) setPrefs({ ...DEFAULTS, ...(data as Prefs) });
        setLoaded(true);
      });
  }, [user, attempt, setLoadFailed]);

  const update = async (key: keyof Prefs, value: boolean) => {
    if (!user) return;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    const { error } = await supabase
      .from('notification_preferences')
      .upsert({ user_id: user.id, ...next }, { onConflict: 'user_id' });
    if (error) {
      setPrefs(prefs);
      toast({ title: t('therapistNotificationPreferencesCard.saveFailedTitle'), description: error.message, variant: 'destructive' });
    }
  };

  return (
    <Card id="notifications" className="scroll-mt-24">
    <CardContent className="p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Bell className="h-4 w-4 text-primary" /> {t('therapistNotificationPreferencesCard.title')}
      </h3>
      <p className="text-xs text-muted-foreground -mt-2">
        {t('therapistNotificationPreferencesCard.subtitle')}
      </p>
      {loadFailed && <LoadFailed onRetry={retry} />}
      <div className="rounded-[16px] bg-sage-pale/60 px-4 py-3.5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-0.5">
            <Label htmlFor="notif-push-device" className="text-sm font-semibold">{t('therapistNotificationPreferencesCard.pushDevice', 'Push on this device')}</Label>
            <p className="text-xs text-muted-foreground">
              {!push.isSupported
                ? t('therapistNotificationPreferencesCard.pushUnsupported', 'This browser cannot show push notifications. On iPhone, add Theralink to your Home Screen first.')
                : t('therapistNotificationPreferencesCard.pushDeviceDesc', 'Turn on for each phone or computer you use. The switches below choose what comes through.')}
            </p>
          </div>
          <Switch
            id="notif-push-device"
            checked={push.isSubscribed}
            onCheckedChange={togglePush}
            disabled={!push.isSupported || pushBusy || push.loading}
          />
        </div>
      </div>
      <div className={loadFailed ? 'hidden' : 'space-y-4'}>
        {ROWS.map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <Label htmlFor={`notif-${row.key}`} className="text-sm">{t(row.labelKey)}</Label>
              <p className="text-xs text-muted-foreground">{t(row.descKey)}</p>
            </div>
            <Switch
              id={`notif-${row.key}`}
              checked={prefs[row.key]}
              onCheckedChange={(v) => update(row.key, v)}
              disabled={!loaded}
              aria-label={t(row.labelKey)}
            />
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-border space-y-4">
        <p className="text-xs font-medium text-foreground">{t('therapistNotificationPreferencesCard.email')}</p>
        <EmailAllNotificationsSwitch />
        {EMAIL_ROWS.map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <Label htmlFor={`notif-${row.key}`} className="text-sm">{t(row.labelKey)}</Label>
              <p className="text-xs text-muted-foreground">{t(row.descKey)}</p>
            </div>
            <Switch
              id={`notif-${row.key}`}
              checked={prefs[row.key]}
              onCheckedChange={(v) => update(row.key, v)}
              disabled={!loaded}
              aria-label={t(row.labelKey)}
            />
          </div>
        ))}
      </div>
    </CardContent>
    </Card>
  );
}
