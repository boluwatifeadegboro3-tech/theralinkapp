import { useState } from 'react';
import { BellRing } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { usePushPreferences, REMINDER_HOURS, formatHour } from '@/hooks/usePushPreferences';

export function PushNotificationCard() {
  const { t } = useTranslation('settings');
  const { isSupported, permission, subscribe, unsubscribe, loading: pushLoading } =
    usePushNotifications();
  const { prefs, loading, update } = usePushPreferences();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const blocked = permission === 'denied';

  const handleMaster = async (on: boolean) => {
    setBusy(true);
    try {
      if (on) {
        const ok = await subscribe();
        if (!ok) {
          toast({
            title: t('pushNotificationCard.toasts.notEnabledTitle'),
            description:
              permission === 'denied'
                ? t('pushNotificationCard.toasts.blockedDescription')
                : t('pushNotificationCard.toasts.genericFailDescription'),
            variant: 'destructive',
          });
          return;
        }
        if (!(await update({ push_enabled: true }))) return;
        toast({ title: t('pushNotificationCard.toasts.onTitle'), description: t('pushNotificationCard.toasts.onDescription') });
      } else {
        await unsubscribe();
        if (!(await update({ push_enabled: false }))) return;
        toast({ title: t('pushNotificationCard.toasts.offTitle') });
      }
    } finally {
      setBusy(false);
    }
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-primary" />
            {t('pushNotificationCard.title')}
          </CardTitle>
          <CardDescription>
            {t('pushNotificationCard.unsupportedDescription')}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BellRing className="h-5 w-5 text-primary" />
          {t('pushNotificationCard.title')}
        </CardTitle>
        <CardDescription>
          {t('pushNotificationCard.supportedDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="push-master">{t('pushNotificationCard.master.label')}</Label>
            <p className="text-sm text-muted-foreground">
              {blocked
                ? t('pushNotificationCard.master.blockedDescription')
                : t('pushNotificationCard.master.enabledDescription')}
            </p>
          </div>
          <Switch
            id="push-master"
            disabled={blocked || busy || pushLoading || loading}
            checked={prefs.push_enabled}
            onCheckedChange={handleMaster}
          />
        </div>

        {prefs.push_enabled && (
          <>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>{t('pushNotificationCard.dailyReminder.label')}</Label>
                <p className="text-sm text-muted-foreground">
                  {t('pushNotificationCard.dailyReminder.description')}
                </p>
              </div>
              <Switch
                checked={prefs.push_daily_reminder}
                onCheckedChange={(v) => update({ push_daily_reminder: v })}
                aria-label={t('pushNotificationCard.dailyReminder.label')}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>{t('pushNotificationCard.reminderTime.label')}</Label>
                <p className="text-sm text-muted-foreground">{t('pushNotificationCard.reminderTime.description')}</p>
              </div>
              <Select
                value={String(prefs.push_reminder_hour)}
                onValueChange={(v) => update({ push_reminder_hour: Number(v) })}
              >
                <SelectTrigger className="w-32" aria-label={t('pushNotificationCard.reminderTime.label')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REMINDER_HOURS.map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {formatHour(h)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>{t('pushNotificationCard.weeklyProgress.label')}</Label>
                <p className="text-sm text-muted-foreground">
                  {t('pushNotificationCard.weeklyProgress.description')}
                </p>
              </div>
              <Switch
                checked={prefs.push_weekly_progress}
                onCheckedChange={(v) => update({ push_weekly_progress: v })}
                aria-label={t('pushNotificationCard.weeklyProgress.label')}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>{t('pushNotificationCard.focusReminders.label')}</Label>
                <p className="text-sm text-muted-foreground">
                  {t('pushNotificationCard.focusReminders.description')}
                </p>
              </div>
              <Switch
                checked={prefs.push_goal_reminders}
                onCheckedChange={(v) => update({ push_goal_reminders: v })}
                aria-label={t('pushNotificationCard.focusReminders.label')}
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
