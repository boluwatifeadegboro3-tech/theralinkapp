import { Bell } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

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
}

export function NotificationSettings({ preferences, onPreferenceChange }: NotificationSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Notifications
        </CardTitle>
        <CardDescription>
          Choose what updates you'd like to receive.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Wellness Nudges removed per product direction — nudge cadence is handled elsewhere. */}

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="daily-quote">Daily Inspirational Quote</Label>
            <p className="text-sm text-muted-foreground">
              Receive a personalized motivational quote each day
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
            <Label htmlFor="circle-reminders">Circle Session Reminders</Label>
            <p className="text-sm text-muted-foreground">
              Get notified before your peer circle sessions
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
            <Label htmlFor="weekly-summary">Weekly Progress Summary</Label>
            <p className="text-sm text-muted-foreground">
              Receive a weekly summary of your wellness journey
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
            <Label htmlFor="milestones">Milestone Achievements</Label>
            <p className="text-sm text-muted-foreground">
              Celebrate when you reach new milestones
            </p>
          </div>
          <Switch
            id="milestones"
            checked={preferences.email_progress_milestones}
            onCheckedChange={(checked) => onPreferenceChange('email_progress_milestones', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="checkin-reminder">Daily Check-in Reminder</Label>
            <p className="text-sm text-muted-foreground">
              A gentle nudge to complete your daily check in
            </p>
          </div>
          <Switch
            id="checkin-reminder"
            checked={preferences.checkin_reminder_enabled}
            onCheckedChange={(checked) => onPreferenceChange('checkin_reminder_enabled', checked)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
