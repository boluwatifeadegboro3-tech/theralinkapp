import { BrandLoader } from '@/components/BrandLoader';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
;
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { NudgeTimeCard } from '@/components/settings/NudgeTimeCard';
import { PushNotificationCard } from '@/components/settings/PushNotificationCard';
import { usePageMeta } from '@/hooks/usePageMeta';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

interface Preferences {
  email_circle_reminders: boolean;
  email_weekly_summary: boolean;
  email_progress_milestones: boolean;
  checkin_reminder_enabled: boolean;
  daily_quote_enabled: boolean;
  morning_stabilization_enabled: boolean;
  midday_reset_enabled: boolean;
  night_intercept_enabled: boolean;
}

const defaults: Preferences = {
  email_circle_reminders: true,
  email_weekly_summary: true,
  email_progress_milestones: true,
  checkin_reminder_enabled: false,
  daily_quote_enabled: false,
  morning_stabilization_enabled: false,
  midday_reset_enabled: false,
  night_intercept_enabled: false,
};

export default function NotificationSettingsPage() {
  const { t } = useTranslation('settings');
  usePageMeta({ title: t('notificationSettingsPage.pageTitle'), description: t('notificationSettingsPage.pageDescription') });
  const { user, userRole } = useAuth();
  const isClient = userRole !== 'therapist' && userRole !== 'admin';
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<Preferences>(defaults);
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      setLoadFailed(!!error);
      if (data) {
        setPrefs({
          email_circle_reminders: data.email_circle_reminders ?? true,
          email_weekly_summary: data.email_weekly_summary ?? true,
          email_progress_milestones: data.email_progress_milestones ?? true,
          checkin_reminder_enabled: data.checkin_reminder_enabled ?? false,
          daily_quote_enabled: data.daily_quote_enabled ?? false,
          morning_stabilization_enabled: (data as any).morning_stabilization_enabled ?? false,
          midday_reset_enabled: (data as any).midday_reset_enabled ?? false,
          night_intercept_enabled: (data as any).night_intercept_enabled ?? false,
        });
      }
      setLoading(false);
    })();
  }, [user, attempt, setLoadFailed]);

  const handleChange = async (key: keyof Preferences, value: boolean) => {
    if (!user) return;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    setSaving(true);
    const { error } = await supabase
      .from('user_preferences')
      .upsert({ user_id: user.id, ...next }, { onConflict: 'user_id' });
    setSaving(false);
    if (error) {
      setPrefs((current) => ({ ...current, [key]: !value }));
      toast({ title: t('notificationSettingsPage.couldNotSave'), description: error.message, variant: 'destructive' });
    }
  };

  return (
    <main className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <SmartBackButton size="sm" />
        {saving && <BrandLoader className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {t('notificationSettingsPage.heading')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('notificationSettingsPage.subheading')}</p>
      </header>
      <div className="w-full flex justify-center py-2">
        <CrisisSupportLink />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <BrandLoader className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : loadFailed ? (
        <LoadFailed onRetry={() => { setLoading(true); retry(); }} />
      ) : (
        <div className="space-y-4">
          <PushNotificationCard />
          <NotificationSettings preferences={prefs} onPreferenceChange={handleChange} showCheckInReminder={isClient} />
          <NudgeTimeCard />
        </div>
      )}
    </main>
  );
}
