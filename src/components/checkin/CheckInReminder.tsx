import { useId, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { dateLanguage } from '@/lib/dateFormat';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { cn } from '@/lib/utils';

/** Kept on the device, so "Not now" is not asked again for two weeks. */
const LATER = 'theralink_reminder_later:';
const WAIT_MS = 14 * 86_400_000;
const TIMES: { label: string; time: string }[] = [
  { label: 'Morning', time: '08:00' },
  { label: 'Lunch', time: '12:30' },
  { label: 'Evening', time: '19:00' },
];
const clock = (time: string) => new Date(`2026-01-01T${time}:00`).toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' });

/**
 * Asks whether to be reminded to check in each day, and at what time. Once on
 * it is one line with the time and a way to change it (`quiet` hides it then).
 * It is the same choice as in Settings.
 */
export function CheckInReminder({ quiet = false, folded = false, className }: { quiet?: boolean; /** One line until it is opened, and never hidden by "Not now". */ folded?: boolean; className?: string }) {
  const say = useSay();
  const { user } = useAuth();
  const id = useId();
  const cache = useQueryClient();
  const push = usePushNotifications();
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState('19:00');
  const [other, setOther] = useState(false);
  const [saving, setSaving] = useState(false);
  const [now] = useState(() => Date.now());
  const [later, setLater] = useState(() => {
    try { return now - Number(localStorage.getItem(`${LATER}${user?.id}`) ?? 0) < WAIT_MS; } catch { return false; }
  });
  const key = ['checkin-reminder', user?.id];
  const { data } = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const [prefs, profile] = await Promise.all([
        supabase.from('user_preferences').select('checkin_reminder_enabled, push_daily_reminder').eq('user_id', user!.id).maybeSingle(),
        supabase.from('profiles').select('reminder_time').eq('id', user!.id).maybeSingle(),
      ]);
      if (prefs.error || profile.error) throw prefs.error ?? profile.error;
      return { on: prefs.data?.checkin_reminder_enabled === true || prefs.data?.push_daily_reminder === true, time: profile.data?.reminder_time?.slice(0, 5) ?? '09:00' };
    },
  });
  // Nothing is asked until we know it is not already on.
  if (!user || !data) return null;
  if (!choosing && (data.on ? quiet : later && !folded)) return null;

  const save = async () => {
    if (!picked || saving) return;
    setSaving(true);
    // The browser asks about notifications only while the tap is fresh, so that comes first.
    const asked = push.subscribe();
    const [prefs, profile] = await Promise.all([
      supabase.from('user_preferences').upsert({ user_id: user.id, checkin_reminder_enabled: true, push_daily_reminder: true } as never, { onConflict: 'user_id' }),
      supabase.from('profiles').update({ reminder_time: picked, reminder_time_chosen: true, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } as never).eq('id', user.id),
    ]);
    if (prefs.error || profile.error) { setSaving(false); notifyChangeFailed(); void cache.invalidateQueries({ queryKey: key }); return; }
    if (await asked) await supabase.from('user_preferences').upsert({ user_id: user.id, push_enabled: true } as never, { onConflict: 'user_id' });
    cache.setQueryData(key, { on: true, time: picked });
    setSaving(false);
    setChoosing(false);
  };
  const notNow = () => {
    if (data.on) { setChoosing(false); return; }
    try { localStorage.setItem(`${LATER}${user.id}`, String(now)); } catch { /* asked again next time */ }
    setLater(true);
    setChoosing(false);
  };

  if (!choosing && (data.on || folded)) {
    return (
      <section aria-labelledby={`${id}-on`} className={cn('flex items-center justify-between gap-4 rounded-[20px] bg-sage-pale px-5 py-4', className)}>
        <div className="min-w-0">
          <h2 id={`${id}-on`} className="font-sans text-[16px] font-semibold text-foreground">{say('Check-in reminder')}</h2>
          <p role="status" className="mt-0.5 text-[15px] text-muted-foreground">{data.on ? say('Every day at {{time}}', { time: clock(data.time) }) : say('One reminder a day, at the time you pick. It never says what you wrote.')}</p>
        </div>
        <Button variant="outline" className="h-11 rounded-full px-5" aria-label={`${data.on ? say('Change') : say('Choose')}: ${say('Check-in reminder')}`} onClick={() => { if (data.on) { setPicked(data.time); setOther(!TIMES.some((x) => x.time === data.time)); } setChoosing(true); }}>{data.on ? say('Change') : say('Choose')}</Button>
      </section>
    );
  }

  const option = (on: boolean) => cn('flex min-h-[56px] w-full items-center justify-between gap-4 rounded-[16px] border px-5 text-start text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    on ? 'border-forest bg-sage-pale font-semibold text-forest' : 'border-border bg-background text-foreground');
  return (
    <section aria-labelledby={`${id}-ask`} className={cn('rounded-[22px] border border-border bg-card px-5 py-5 sm:px-6', className)}>
      <h2 id={`${id}-ask`} className="font-display text-[23px] leading-snug text-foreground">{data.on ? say('When shall we remind you?') : say('Shall we remind you tomorrow?')}</h2>
      <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{say('One reminder a day, at the time you pick. It never says what you wrote.')}</p>
      <div role="group" aria-labelledby={`${id}-ask`} className="mt-4 space-y-2.5">
        {TIMES.map((x) => (
          <button key={x.time} type="button" aria-pressed={!other && picked === x.time} onClick={() => { setOther(false); setPicked(x.time); }} className={option(!other && picked === x.time)}>
            <span>{say(x.label)}</span>{' '}<span>{clock(x.time)}</span>
          </button>
        ))}
        {other ? (
          <div className={option(true)}>
            <label htmlFor={`${id}-time`}>{say('Another time')}</label>
            <Input id={`${id}-time`} type="time" value={picked} onChange={(e) => setPicked(e.target.value)} className="h-11 w-auto bg-background text-[16px]" />
          </div>
        ) : (
          <button type="button" aria-pressed={false} onClick={() => setOther(true)} className={option(false)}><span>{say('Another time')}</span>{' '}<span>{say('Choose')}</span></button>
        )}
      </div>
      <Button className="mt-5 h-[52px] w-full rounded-full text-[16px] font-semibold" disabled={!picked || saving} onClick={() => void save()}>{saving ? say('Saving…') : say('Remind me at {{time}}', { time: picked ? clock(picked) : '…' })}</Button>
      <button type="button" onClick={notNow} className="mx-auto mt-2 flex min-h-11 items-center px-4 text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('Not now')}</button>
    </section>
  );
}
