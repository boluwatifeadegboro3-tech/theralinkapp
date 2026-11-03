import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export interface PushPreferences {
  push_enabled: boolean;
  push_reminder_hour: number;
  push_daily_reminder: boolean;
  push_weekly_progress: boolean;
  push_goal_reminders: boolean;
  push_prompt_dismissed_at: string | null;
}

const DEFAULTS: PushPreferences = {
  push_enabled: false,
  push_reminder_hour: 9,
  push_daily_reminder: false,
  push_weekly_progress: true,
  push_goal_reminders: true,
  push_prompt_dismissed_at: null,
};

export const REMINDER_HOURS = [6, 7, 8, 9, 10, 12, 14, 17, 18, 19, 20, 21];

export function formatHour(hour: number) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${hour < 12 ? 'am' : 'pm'}`;
}

export function usePushPreferences() {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState<PushPreferences>(DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- stops the loading spinner when there's no signed-in user to fetch for, not render-computable
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from('user_preferences')
        .select(
          'push_enabled, push_reminder_hour, push_daily_reminder, push_weekly_progress, push_goal_reminders, push_prompt_dismissed_at',
        )
        .eq('user_id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if (data) setPrefs({ ...DEFAULTS, ...(data as Partial<PushPreferences>) });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const update = useCallback(
    async (patch: Partial<PushPreferences>) => {
      if (!user) return;
      setPrefs((prev) => ({ ...prev, ...patch }));
      // Keep the person's timezone current so reminders land at their local hour.
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      await supabase
        .from('user_preferences')
        .upsert({ user_id: user.id, ...patch }, { onConflict: 'user_id' });
      if (timezone) {
        await supabase.from('profiles').update({ timezone }).eq('id', user.id);
      }
    },
    [user],
  );

  return { prefs, loading, update };
}
