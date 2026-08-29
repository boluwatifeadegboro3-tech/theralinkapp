import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { NudgeTimeCard } from '@/components/settings/NudgeTimeCard';
import { PushNotificationCard } from '@/components/settings/PushNotificationCard';
import { usePageMeta } from '@/hooks/usePageMeta';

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
  checkin_reminder_enabled: true,
  daily_quote_enabled: true,
  morning_stabilization_enabled: true,
  midday_reset_enabled: false,
  night_intercept_enabled: true,
};

export default function NotificationSettingsPage() {
  usePageMeta({ title: 'Notification settings · Theralink', description: 'Manage your notification preferences.' });
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<Preferences>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (data) {
        setPrefs({
          email_circle_reminders: data.email_circle_reminders ?? true,
          email_weekly_summary: data.email_weekly_summary ?? true,
          email_progress_milestones: data.email_progress_milestones ?? true,
          checkin_reminder_enabled: data.checkin_reminder_enabled ?? true,
          daily_quote_enabled: data.daily_quote_enabled ?? true,
          morning_stabilization_enabled: (data as any).morning_stabilization_enabled ?? true,
          midday_reset_enabled: (data as any).midday_reset_enabled ?? false,
          night_intercept_enabled: (data as any).night_intercept_enabled ?? true,
        });
      }
      setLoading(false);
    })();
  }, [user]);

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
      toast({ title: 'Could not save', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <main className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
          Notification settings
        </h1>
        <p className="text-sm text-muted-foreground">Control the reminders, nudges, and emails Theralink sends you.</p>
      </header>
      <div className="w-full flex justify-center py-2">
        <CrisisSupportLink />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-4">
          <PushNotificationCard />
          <NotificationSettings preferences={prefs} onPreferenceChange={handleChange} />
          <NudgeTimeCard />
        </div>
      )}
    </main>
  );
}
