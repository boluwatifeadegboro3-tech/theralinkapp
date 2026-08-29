import { useState } from 'react';
import { BellRing } from 'lucide-react';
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
            title: 'Notifications not enabled',
            description:
              permission === 'denied'
                ? 'Your browser is blocking notifications for Theralink. You can allow them in your browser settings.'
                : 'We could not turn notifications on just now.',
            variant: 'destructive',
          });
          return;
        }
        await update({ push_enabled: true });
        toast({ title: 'Notifications on', description: 'We will only send what you choose below.' });
      } else {
        await unsubscribe();
        await update({ push_enabled: false });
        toast({ title: 'Notifications off' });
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
            Reminders
          </CardTitle>
          <CardDescription>
            This device or browser does not support notifications. You can still use Theralink
            normally — nothing depends on reminders.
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
          Reminders
        </CardTitle>
        <CardDescription>
          Gentle nudges on this device. You choose the time, and you can turn everything off in one
          switch.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="push-master">Notifications</Label>
            <p className="text-sm text-muted-foreground">
              {blocked
                ? 'Blocked by your browser. Allow notifications for Theralink in your browser settings to turn these on.'
                : 'Turn reminders on for this device.'}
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
                <Label>Daily check-in reminder</Label>
                <p className="text-sm text-muted-foreground">
                  Only sent if you have not already checked in.
                </p>
              </div>
              <Switch
                checked={prefs.push_daily_reminder}
                onCheckedChange={(v) => update({ push_daily_reminder: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>Reminder time</Label>
                <p className="text-sm text-muted-foreground">Sent in your local time.</p>
              </div>
              <Select
                value={String(prefs.push_reminder_hour)}
                onValueChange={(v) => update({ push_reminder_hour: Number(v) })}
              >
                <SelectTrigger className="w-32">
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
                <Label>Weekly progress</Label>
                <p className="text-sm text-muted-foreground">
                  A Sunday morning look at how your week went.
                </p>
              </div>
              <Switch
                checked={prefs.push_weekly_progress}
                onCheckedChange={(v) => update({ push_weekly_progress: v })}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>Focus reminders</Label>
                <p className="text-sm text-muted-foreground">
                  When the focus you chose reaches the end of its timeframe.
                </p>
              </div>
              <Switch
                checked={prefs.push_goal_reminders}
                onCheckedChange={(v) => update({ push_goal_reminders: v })}
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
