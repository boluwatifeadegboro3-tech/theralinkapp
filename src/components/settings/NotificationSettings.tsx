import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { EmailAllNotificationsSwitch } from './EmailAllNotificationsSwitch';

interface UserPreferences {
  email_circle_reminders: boolean;
  email_weekly_summary: boolean;
  email_progress_milestones: boolean;
  checkin_reminder_enabled: boolean;
  daily_quote_enabled: boolean;
  morning_stabilization_enabled: boolean;
  midday_reset_enabled: boolean;
  night_intercept_enabled: boolean;
}

interface NotificationSettingsProps {
  preferences: UserPreferences;
  onPreferenceChange: (key: keyof UserPreferences, value: boolean) => void;
  /** Check-in reminders are client-only; therapists and admins never get them. */
  showCheckInReminder?: boolean;
}

export function NotificationSettings({ preferences, onPreferenceChange, showCheckInReminder = true }: NotificationSettingsProps) {
  const { t } = useTranslation('settings');
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          {t('notificationSettingsCard.title')}
        </CardTitle>
        <CardDescription>
          {t('notificationSettingsCard.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <EmailAllNotificationsSwitch />

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="daily-quote">{t('notificationSettingsCard.dailyQuote.label')}</Label>
            <p className="text-sm text-muted-foreground">
              {t('notificationSettingsCard.dailyQuote.description')}
            </p>
          </div>
          <Switch
            id="daily-quote"
            checked={preferences.daily_quote_enabled}
            onCheckedChange={(checked) => onPreferenceChange('daily_quote_enabled', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="circle-reminders">{t('notificationSettingsCard.circleReminders.label')}</Label>
            <p className="text-sm text-muted-foreground">
              {t('notificationSettingsCard.circleReminders.description')}
            </p>
          </div>
          <Switch
            id="circle-reminders"
            checked={preferences.email_circle_reminders}
            onCheckedChange={(checked) => onPreferenceChange('email_circle_reminders', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="weekly-summary">{t('notificationSettingsCard.weeklySummary.label')}</Label>
            <p className="text-sm text-muted-foreground">
              {t('notificationSettingsCard.weeklySummary.description')}
            </p>
          </div>
          <Switch
            id="weekly-summary"
            checked={preferences.email_weekly_summary}
            onCheckedChange={(checked) => onPreferenceChange('email_weekly_summary', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="milestones">{t('notificationSettingsCard.milestones.label')}</Label>
            <p className="text-sm text-muted-foreground">
              {t('notificationSettingsCard.milestones.description')}
            </p>
          </div>
          <Switch
            id="milestones"
            checked={preferences.email_progress_milestones}
            onCheckedChange={(checked) => onPreferenceChange('email_progress_milestones', checked)}
          />
        </div>

        {showCheckInReminder && (
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="checkin-reminder">{t('notificationSettingsCard.checkinReminder.label')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('notificationSettingsCard.checkinReminder.description')}
              </p>
            </div>
            <Switch
              id="checkin-reminder"
              checked={preferences.checkin_reminder_enabled}
              onCheckedChange={(checked) => onPreferenceChange('checkin_reminder_enabled', checked)}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
