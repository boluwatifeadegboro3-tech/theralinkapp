import { useEffect, useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { useToast } from '@/hooks/use-toast';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { usePausedAreas } from '@/hooks/usePausedAreas';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { LoadFailed } from '@/components/common/LoadFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

interface Choices {
  email_all_notifications: boolean;
  daily_quote_enabled: boolean;
  checkin: boolean;
  week: boolean;
  email_circle_reminders: boolean;
  email_progress_milestones: boolean;
  push_goal_reminders: boolean;
  quiet_from: string | null;
  quiet_until: string | null;
  reminder_time: string;
}

/** Postgres sends a time as HH:MM:SS; a time box wants HH:MM. */
const clock = (value: string | null | undefined) => (value ? value.slice(0, 5) : null);

function Row({ title, note, id, children }: { title: string; note?: ReactNode; id?: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-[68px] items-center justify-between gap-4 border-b border-border/60 px-5 py-3.5 last:border-0">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[16px] font-semibold leading-snug text-foreground">{title}</label>
        {note && <p id={id && `${id}-note`} className="mt-0.5 text-[14px] leading-snug text-muted-foreground">{note}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-2.5 text-[15px] text-muted-foreground">{title}</h2>
      <div className="overflow-hidden rounded-[22px] border border-card-border bg-card">{children}</div>
    </section>
  );
}

/** Every notification choice, in one place: how we reach you, what for, and when not to. */
export function NotificationChoices({ showCheckIn = true }: { showCheckIn?: boolean }) {
  const say = useSay();
  const { t } = useTranslation('settings');
  const { user } = useAuth();
  const userId = user?.id;
  const { toast } = useToast();
  const push = usePushNotifications();
  const circlesPaused = usePausedAreas().isMarkedPaused('/circles');
  const [choices, setChoices] = useState<Choices | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const [pushBusy, setPushBusy] = useState(false);
  const [time, setTime] = useState('');
  const [quiet, setQuiet] = useState<{ from: string; until: string } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    (async () => {
      const [prefs, email, profile] = await Promise.all([
        supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('notification_preferences').select('email_all_notifications').eq('user_id', userId).maybeSingle(),
        supabase.from('profiles').select('reminder_time').eq('id', userId).maybeSingle(),
      ]);
      if (!live) return;
      if (prefs.error || email.error || profile.error) { setFailed(true); return; }
      const p = prefs.data;
      const reminder = clock(profile.data?.reminder_time) ?? '09:00';
      setTime(reminder);
      setChoices({
        email_all_notifications: email.data?.email_all_notifications !== false,
        daily_quote_enabled: p?.daily_quote_enabled === true,
        checkin: p?.checkin_reminder_enabled === true || p?.push_daily_reminder === true,
        week: p?.email_weekly_summary !== false || p?.push_weekly_progress !== false,
        email_circle_reminders: p?.email_circle_reminders !== false,
        email_progress_milestones: p?.email_progress_milestones !== false,
        push_goal_reminders: p?.push_goal_reminders !== false,
        quiet_from: clock(p?.quiet_from),
        quiet_until: clock(p?.quiet_until),
        reminder_time: reminder,
      });
    })();
    return () => { live = false; };
  }, [userId, attempt, setFailed]);

  if (failed) return <LoadFailed onRetry={retry} />;
  if (!choices || !userId) return <div className="flex justify-center py-16"><BrandLoader className="h-6 w-6" /></div>;

  /** Shows the change at once and puts back what is stored if it did not save. */
  const change = async (next: Partial<Choices>, save: () => PromiseLike<{ error: unknown }>) => {
    const before = Object.fromEntries(Object.keys(next).map((k) => [k, choices[k as keyof Choices]])) as Partial<Choices>;
    setChoices((c) => c && { ...c, ...next });
    const { error } = await save();
    if (!error) return true;
    setChoices((c) => c && { ...c, ...before });
    notifyChangeFailed();
    return false;
  };
  const savePrefs = (patch: Record<string, unknown>) =>
    supabase.from('user_preferences').upsert({ user_id: userId, ...patch } as never, { onConflict: 'user_id' });

  const togglePush = async (on: boolean) => {
    setPushBusy(true);
    try {
      if (!on) { if (!(await push.unsubscribe())) notifyChangeFailed(); return; }
      if (await push.subscribe()) {
        // Alerts follow this device's clock, for reminders and quiet hours alike.
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        await Promise.all([savePrefs({ push_enabled: true }), supabase.from('profiles').update({ timezone }).eq('id', userId)]);
      } else {
        toast({ title: t('pushNotificationCard.toasts.notEnabledTitle'), description: t(Notification.permission === 'denied' ? 'pushNotificationCard.toasts.blockedDescription' : 'pushNotificationCard.toasts.genericFailDescription'), variant: 'destructive' });
      }
    } finally {
      setPushBusy(false);
    }
  };

  const saveTime = async () => {
    if (!time || time === choices.reminder_time) { setTime(choices.reminder_time); return; }
    const saved = await change({ reminder_time: time }, () =>
      supabase.from('profiles').update({ reminder_time: time, reminder_time_chosen: true } as never).eq('id', userId));
    if (!saved) setTime(choices.reminder_time);
  };

  const saveQuiet = async (from: string | null, until: string | null) => {
    if (await change({ quiet_from: from, quiet_until: until }, () => savePrefs({ quiet_from: from, quiet_until: until }))) setQuiet(null);
  };

  const toggle = (id: string, title: string, note: string | undefined, key: 'daily_quote_enabled' | 'checkin' | 'week' | 'email_circle_reminders' | 'email_progress_milestones' | 'push_goal_reminders', columns: string[]) => (
    <Row key={id} id={id} title={title} note={note}>
      <Switch id={id} checked={choices[key]} aria-describedby={note ? `${id}-note` : undefined}
        onCheckedChange={(on) => change({ [key]: on }, () => savePrefs(Object.fromEntries(columns.map((c) => [c, on]))))} />
    </Row>
  );

  const blocked = push.permission === 'denied';
  const phoneNote = !push.isSupported
    ? say('On iPhone, add Theralink to your Home Screen first.')
    : blocked ? t('pushNotificationCard.toasts.blockedDescription') : undefined;

  return (
    <div className="space-y-8">
      <Group title={say('How we reach you')}>
        <Row id="notify-device" title={say('On this device')} note={phoneNote}>
          <Switch id="notify-device" checked={push.isSubscribed} onCheckedChange={togglePush} disabled={!push.isSupported || (blocked && !push.isSubscribed) || pushBusy || push.loading} />
        </Row>
        <Row id="notify-email" title={say('By email')} note={choices.email_all_notifications ? undefined : say('Answers to your requests and refunds still come by email.')}>
          <Switch id="notify-email" checked={choices.email_all_notifications}
            onCheckedChange={(on) => change({ email_all_notifications: on }, () =>
              supabase.from('notification_preferences').upsert({ user_id: userId, email_all_notifications: on } as never, { onConflict: 'user_id' }))} />
        </Row>
      </Group>

      <Group title={say('What for')}>
        <Row title={say('Messages and sessions')} note={say('Always on')} />
        {toggle('notify-moment', t('notificationSettingsCard.dailyQuote.label'), say('One gentle idea a day'), 'daily_quote_enabled', ['daily_quote_enabled'])}
        {showCheckIn && toggle('notify-checkin', t('notificationSettingsCard.checkinReminder.label'), t('pushNotificationCard.dailyReminder.description'), 'checkin', ['checkin_reminder_enabled', 'push_daily_reminder'])}
        {toggle('notify-week', say('Your week'), format(new Date(2026, 0, 4), 'EEEE'), 'week', ['email_weekly_summary', 'push_weekly_progress'])}
        <Row id="notify-time" title={t('pushNotificationCard.reminderTime.label')}>
          <Input id="notify-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} onBlur={saveTime} className="h-11 w-[152px] rounded-full px-4" />
        </Row>
        <details className="group">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 text-[15px] font-semibold text-forest [&::-webkit-details-marker]:hidden">
            {say('More choices')}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-border/60">
            {!circlesPaused && toggle('notify-circles', t('notificationSettingsCard.circleReminders.label'), undefined, 'email_circle_reminders', ['email_circle_reminders'])}
            {toggle('notify-goal', t('pushNotificationCard.focusReminders.label'), t('pushNotificationCard.focusReminders.description'), 'push_goal_reminders', ['push_goal_reminders'])}
            {toggle('notify-milestones', t('notificationSettingsCard.milestones.label'), t('notificationSettingsCard.milestones.description'), 'email_progress_milestones', ['email_progress_milestones'])}
          </div>
        </details>
      </Group>

      <Group title={say('Quiet hours')}>
        {quiet ? (
          <form className="space-y-4 px-5 py-5" onSubmit={(e) => { e.preventDefault(); saveQuiet(quiet.from, quiet.until); }}>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[14px] text-muted-foreground">{say('From')}
                <Input type="time" required value={quiet.from} onChange={(e) => setQuiet({ ...quiet, from: e.target.value })} className="mt-1.5 h-12 rounded-2xl text-foreground" />
              </label>
              <label className="text-[14px] text-muted-foreground">{say('Until')}
                <Input type="time" required value={quiet.until} onChange={(e) => setQuiet({ ...quiet, until: e.target.value })} className="mt-1.5 h-12 rounded-2xl text-foreground" />
              </label>
            </div>
            <Button type="submit" className="h-12 w-full rounded-full" disabled={!quiet.from || !quiet.until || quiet.from === quiet.until}>{say('Save')}</Button>
            <Button type="button" variant="ghost" className="h-11 w-full rounded-full" onClick={() => (choices.quiet_from ? saveQuiet(null, null) : setQuiet(null))}>
              {choices.quiet_from ? say('Turn off quiet hours') : say('Cancel')}
            </Button>
          </form>
        ) : (
          <Row
            title={choices.quiet_from && choices.quiet_until ? `${choices.quiet_from} – ${choices.quiet_until}` : say('Not set')}
            note={say('Phone alerts wait until these hours end. Urgent ones and your own reminders still arrive.')}
          >
            <Button type="button" variant="ghost" className="h-11 rounded-full px-3 font-semibold text-forest" onClick={() => setQuiet({ from: choices.quiet_from ?? '22:00', until: choices.quiet_until ?? '08:00' })}>
              {choices.quiet_from ? say('Change') : say('Set')}
            </Button>
          </Row>
        )}
      </Group>
    </div>
  );
}
